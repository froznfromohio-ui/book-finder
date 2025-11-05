import React from 'react';
import { Notification } from '../types';
import { CheckCircleIcon, XCircleIcon, CloseIcon } from './icons';

interface NotificationItemProps {
  notification: Notification;
  onDismiss: (id: number) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onDismiss }) => {
  const { type, message } = notification;

  const baseClasses = "flex items-center w-full max-w-xs p-4 space-x-4 rtl:space-x-reverse divide-x rtl:divide-x-reverse rounded-lg shadow text-gray-700 divide-gray-200 space-x bg-white";
  
  const Icon = () => {
      switch (type) {
          case 'success':
              return <CheckCircleIcon className="w-6 h-6 text-emerald-600"/>
          case 'error':
              return <XCircleIcon className="w-6 h-6 text-rose-600"/>
          case 'info':
              return <CheckCircleIcon className="w-6 h-6 text-sky-600"/>
      }
  }

  return (
    <div className={baseClasses} role="alert">
      <Icon />
      <div className="ps-4 text-sm font-normal">{message}</div>
      <button 
        onClick={() => onDismiss(notification.id)}
        className="p-1.5 -m-1.5 ml-auto inline-flex items-center justify-center text-gray-400 hover:text-gray-900 rounded-lg focus:ring-2 focus:ring-gray-300 hover:bg-gray-100"
      >
        <span className="sr-only">Close</span>
        <CloseIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

interface NotificationContainerProps {
    notifications: Notification[];
    onDismiss: (id: number) => void;
}

const NotificationContainer: React.FC<NotificationContainerProps> = ({ notifications, onDismiss }) => {
    return (
        <div className="fixed top-5 right-5 z-50 space-y-4">
            {notifications.map(notification => (
                <NotificationItem key={notification.id} notification={notification} onDismiss={onDismiss} />
            ))}
        </div>
    )
}

export default NotificationContainer;