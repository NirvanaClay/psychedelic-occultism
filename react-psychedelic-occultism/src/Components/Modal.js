import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

import '../Styles/modal.scss';

const Modal = ({
  children,
  title,
  onClose,
  disableClose = false,
}) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    dialog.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, []);

  const handleCancel = (e) => {
    e.preventDefault();

    if (!disableClose) {
      onClose();
    }
  };

  const handleBackdropClick = (e) => {
    if (
      e.target === e.currentTarget &&
      !disableClose
    ) {
      onClose();
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="modal"
      aria-label={title}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className="modal__container">
        <header className="modal__header">
          <h2>{title}</h2>

          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            disabled={disableClose}
            aria-label="Close modal"
            title="Close"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </header>

        <div className="modal__content">
          {children}
        </div>
      </div>
    </dialog>,
    document.body
  );
};

export default Modal;