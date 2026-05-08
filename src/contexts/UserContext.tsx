
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User, Event } from "@/types";

interface UserContextType {
  currentUser: User | null;
  bookings: Event[];
  setCurrentUser: (user: User | null) => void;
  addBooking: (booking: Event) => void;
  updateBooking: (id: string, status: Event["status"]) => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Partial<User>, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}


// All user and booking data is now handled by backend API and localStorage only.

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null); // Start with no logged-in user
  const [bookings, setBookings] = useState<Event[]>([]); // Start with no bookings
  
  const addBooking = (booking: Event) => {
    setBookings(prev => [...prev, booking]);
  };

  const updateBooking = (id: string, status: Event["status"]) => {
    setBookings(prev => 
      prev.map(booking => 
        booking.id === id ? {...booking, status} : booking
      )
    );
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) return false;
      const data = await res.json();
      // Map backend user shape to frontend User
      const mappedUser: User = {
        id: data.user._id || data.user.id,
        username: data.user.name,
        email: data.user.email,
        fullName: data.user.name,
        role: data.user.role,
      };
      setCurrentUser(mappedUser);
      localStorage.setItem('eventifyUser', JSON.stringify(mappedUser));
      // Optionally: setBookings([]); // or fetch user bookings here
      return true;
    } catch (err) {
      return false;
    }
  };

  const register = async (userData: Partial<User>, password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Backend expects name (can accept fullName/username), email, password, role
          name: userData.fullName || userData.username,
          fullName: userData.fullName,
          username: userData.username,
          email: userData.email,
          role: userData.role,
          password,
        })
      });
      if (!res.ok) return false;
      const data = await res.json();
      const mappedUser: User = {
        id: data.user._id || data.user.id,
        username: data.user.name,
        email: data.user.email,
        fullName: data.user.name,
        role: data.user.role,
      };
      setCurrentUser(mappedUser);
      localStorage.setItem('eventifyUser', JSON.stringify(mappedUser));
      // Optionally: setBookings([]);
      return true;
    } catch (err) {
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setBookings([]);
    localStorage.removeItem('eventifyUser');
  };

  // Restore user from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('eventifyUser');
    if (stored) {
      try {
        setCurrentUser(JSON.parse(stored));
      } catch {
        setCurrentUser(null);
      }
    } else {
      setCurrentUser(null);
    }
  }, []);

  return (
    <UserContext.Provider 
      value={{ 
        currentUser, 
        bookings, 
        setCurrentUser, 
        addBooking,
        updateBooking,
        login, 
        register,
        logout, 
        isAuthenticated: !!currentUser 
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
