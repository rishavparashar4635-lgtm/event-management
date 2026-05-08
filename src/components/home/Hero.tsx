
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Hero = () => {
  return (
    <div className="event-gradient py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-generic purple mb-6 font-playfair">
          Plan Your Perfect Event
        </h1>
        <p className="text-lg md:text-xl text-genericpurple/90 mb-14 max-w-3xl mx-auto">
          From weddings to corporate retreats, EventSphere makes planning your event simple,
          seamless, and memorable.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-5">
          <Link to="/book">
            <Button size="lg" className="bg-black text-eventPurple-600 hover:bg-eventPurple-100 hover:text-eventPurple-700 h-14 px-8 text-lg">
              Book an Event
            </Button>
          </Link>
          <Link to="/register">
            <Button size="lg" variant="outline" className="border-black text-black hover:bg-white/10 h-14 px-8 text-lg">
              Sign Up
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Hero;
