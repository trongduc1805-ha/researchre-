import type { User } from '../types';

// Hardcoded user data based on the provided list
export const allowedUsers: User[] = [
  { id: 11240461, username: 'trongduc', fullName: 'Nguyễn Trọng Đức' },
  { id: 11240440, username: 'haanh', fullName: 'Phạm Nguyễn Hà Anh' },
  { id: 11240508, username: 'ngockhanh', fullName: 'Lê Ngọc Khánh' },
  { id: 11240589, username: 'quynhtrang', fullName: 'Trần Quỳnh Trang' },
  { id: 11242004, username: 'kimkhanh', fullName: 'Nguyễn Kim Khánh' },
];

const passwords: Record<string, string> = {
  'trongduc': '11240461',
  'haanh': '11240440',
  'ngockhanh': '11240508',
  'quynhtrang': '11240589',
  'kimkhanh': '11242004',
};

export const signIn = (username: string, password: string): Promise<User | null> => {
  return new Promise((resolve) => {
    // Simulate a network delay
    setTimeout(() => {
      const user = allowedUsers.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (user && passwords[user.username] === password) {
        resolve(user);
      } else {
        resolve(null);
      }
    }, 500);
  });
};

export const signOut = (): Promise<void> => {
    return new Promise((resolve) => {
        // In a real app, this would invalidate a token on the server
        setTimeout(() => {
            resolve();
        }, 200);
    });
};
