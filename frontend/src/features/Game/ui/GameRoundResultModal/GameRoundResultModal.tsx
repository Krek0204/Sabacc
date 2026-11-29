import { memo, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '@/features/Auth';
import type { RoomState } from '@/entities/Room/types/room';
import { CountdownTimer } from '@/shared/ui/CountdownTimer';
import { useOpponent } from '@/shared/lib/hooks/useOpponent';
import hud from '@/shared/ui/Hud/Hud.module.scss';
import type { Player } from '../../model/types/game';
import cls from './GameRoundResultModal.module.scss';

interface GameRoundResultModalProps {
  roundResult: { round?: number; players: Player[] };
  roomState: RoomState;
  secondsLeft: number;
  onClose: () => void;
}

export const GameRoundResultModal = memo(({ roundResult, roomState, secondsLeft, onClose }: GameRoundResultModalProps) => {
  const user = useSelector(selectCurrentUser);
  const opponent = useOpponent(user?.id, roomState);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // Сервер определяет порядок с учётом активных жетонов.
  const [first, second] = roundResult.players;
  const hasRatings = first?.handRating != null && second?.handRating != null;
  const ranked = hasRatings && (first.handRating.first !== second.handRating.first
    || first.handRating.second !== second.handRating.second);
  const draw = hasRatings && !ranked;
  let title = 'Результат раунда';
  let outcome = 'neutral';
  if (draw) {
    title = 'Раунд завершён вничью';
  } else if (ranked) {
    const won = first.playerId === user?.id;
    title = won ? 'Вы выиграли раунд' : 'Вы проиграли раунд';
    outcome = won ? 'winner' : 'loser';
  }

  return (
    <dialog
      ref={dialogRef}
      className={cls.dialog}
      data-outcome={outcome}
      aria-labelledby="round-result-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom) {
          onClose();
        }
      }}
    >
      <header className={cls.header}>
        <div>
          <p className={cls.eyebrow}>Вскрытие{roundResult.round != null ? ` · Раунд ${roundResult.round}` : ''}</p>
          <h2 id="round-result-title">{title}</h2>
        </div>
        <CountdownTimer secondsLeft={secondsLeft} caption="до закрытия" />
      </header>

      <ul className={cls.list}>
        {roundResult.players.map((player, index) => {
          const won = ranked && index === 0;
          const result = ranked ? (won ? 'winner' : 'loser') : 'neutral';
          const name = player.playerId === user?.id
            ? `${user.username} · Вы` : opponent?.username ?? 'Соперник';
          const rating = player.handRating;
          const chipAction = ranked && !won ? 'Потеряно фишек' : 'Возвращено фишек';
          return (
            <li key={player.playerId} className={cls.player} data-result={result}>
              <div className={cls.playerHeader}>
                <h3>{name}</h3>
                <span className={cls.result}>
                  <span aria-hidden="true">{ranked ? (won ? '✓' : '×') : '='}</span>
                  {ranked ? (won ? 'Победитель раунда' : 'Поражение в раунде') : draw ? 'Ничья' : 'Результат'}
                </span>
              </div>
              {rating && (
                <p className={cls.hand}>
                  <strong>{rating.first === 0 ? 'Сабакк' : `Разница ${rating.first}`}</strong>
                  <span>{rating.first === 0 ? `Номинал ${rating.second}` : `Старшая карта ${rating.second}`}</span>
                </p>
              )}
              <dl className={cls.chips}>
                <div>
                  <dt>{hasRatings ? chipAction : 'Банк раунда'}</dt>
                  <dd>{ranked && !won ? '−' : hasRatings ? '+' : ''}{player.spentChips}</dd>
                </div>
                <div>
                  <dt>Запас после расчёта</dt>
                  <dd>{player.remainChips}</dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ul>

      <footer className={cls.footer}>
        <p>Закройте результат, чтобы перейти дальше.</p>
        <button type="button" className={`${hud.button} ${hud.gold}`} onClick={onClose}>
          Закрыть результат
        </button>
      </footer>
    </dialog>
  );
});
