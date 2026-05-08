
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, ReceiptText, Settings, LogOut, Building, FileText } from "lucide-react";
import { useUser } from "@/contexts/UserContext";

const Navbar = () => {
  const { currentUser, isAuthenticated, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!currentUser) return '/';
    
    switch (currentUser.role) {
      case 'venue_owner':
        return '/venue-dashboard';
      case 'service_provider':
        return '/service-dashboard';
      default:
        return '/my-bookings';
    }
  };

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <div className="bg-eventPurple-500 text-black font-bold rounded-md w-10 h-10 flex items-center justify-center mr-2">
                ES
              </div>
              <span className="font-semibold text-xl text-eventPurple-900">EventSphere</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <Link to="/" className="text-black-700 hover:text-eventPurple-600">
              Home
            </Link>
            
            {isAuthenticated && currentUser?.role === "customer" && (
              <Link to="/book" className="text-black-700 hover:text-eventPurple-800">
                Book Event
              </Link>
            )}
            
            <Link to="/venues" className="text-black-700 hover:text-eventPurple-800">
              Explore Venues
            </Link>
            
            <Link to="/services" className="text-black-700 hover:text-eventPurple-800">
              Explore Services
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {!isAuthenticated ? (
              <div className="hidden md:flex items-center space-x-4">
                <Link to="/login">
                  <Button variant="outline" className="text-black mr-5">
                    Log in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="text-black-700 bg-eventPurple-500 hover:bg-eventPurple-400">
                    Sign up
                  </Button>
                </Link>
              </div>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full bg-eventPurple-100 h-10 w-10 p-0">
                    {currentUser?.avatar ? (
                      <img 
                        src={currentUser.avatar} 
                        alt={currentUser.fullName}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-5 w-5 text-eventPurple-600" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-white">
                  <DropdownMenuLabel>{currentUser?.fullName}</DropdownMenuLabel>
                  <DropdownMenuLabel className="text-xs text-gray-500 font-normal">
                    {currentUser?.role === "customer" ? "Event Customer" : 
                     currentUser?.role === "venue_owner" ? "Venue Owner" : "Service Provider"}
                  </DropdownMenuLabel>
                  
                  <DropdownMenuSeparator />
                  
                  <Link to="/profile">
                    <DropdownMenuItem className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                  </Link>
                  
                  {currentUser?.role === "customer" && (
                    <Link to="/my-bookings">
                      <DropdownMenuItem className="cursor-pointer">
                        <ReceiptText className="mr-2 h-4 w-4" />
                        <span>My Bookings</span>
                      </DropdownMenuItem>
                    </Link>
                  )}
                  
                  {currentUser?.role === "venue_owner" && (
                    <Link to="/venue-dashboard">
                      <DropdownMenuItem className="cursor-pointer">
                        <Building className="mr-2 h-4 w-4" />
                        <span>Venue Dashboard</span>
                      </DropdownMenuItem>
                    </Link>
                  )}
                  
                  {currentUser?.role === "service_provider" && (
                    <Link to="/service-dashboard">
                      <DropdownMenuItem className="cursor-pointer">
                        <FileText className="mr-2 h-4 w-4" />
                        <span>Service Dashboard</span>
                      </DropdownMenuItem>
                    </Link>
                  )}
                  
                  <DropdownMenuItem className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem className="cursor-pointer" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
