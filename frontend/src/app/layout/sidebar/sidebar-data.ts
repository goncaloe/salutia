import { IconName } from '../../shared/ui/icon';

export const sidebarData = {
  user: {
    name: 'Utilizador Salutia',
    email: 'utilizador@salutia.com',
  },
  navMain: [
    { title: 'Dashboard', url: '/dashboard', icon: 'grid' },
    { title: 'Clientes', url: '/clients', icon: 'users' },
    { title: 'Cartões', url: '/cards', icon: 'creditCard' },
    { title: 'Utilizadores', url: '/users', icon: 'manageAccounts' },
    { title: 'Definições', url: '/settings', icon: 'settings' },
  ] satisfies { title: string; url: string; icon: IconName }[],
};
