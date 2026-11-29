import { useId } from 'react';
import { Modal } from '@/shared/ui/Modal/Modal';
import cls from './UserExistsModal.module.scss';

interface UserExistsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserExistsModal = ({ isOpen, onClose }: UserExistsModalProps) => {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Modal isOpen={isOpen} onClose={onClose} className={cls.modal} contentClassName={cls.UserExistsModal}>
      <section role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId}>
        <h2 id={titleId}>Ник уже занят</h2>
        <p id={descriptionId}>Пользователь с таким именем уже существует. Выберите другой ник, чтобы войти в игру.</p>
        <button type="button" onClick={onClose}>Изменить ник</button>
      </section>
    </Modal>
  );
};

export default UserExistsModal;
