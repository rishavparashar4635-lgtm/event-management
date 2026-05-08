
import { Link } from "react-router-dom";
import { Building, Camera, Music2, Utensils, Heart } from "lucide-react";

const services = [
  {
    title: "Premium Venues",
    description: "Choose from a curated selection of stunning venues perfect for any occasion.",
    icon: Building,
  },
  {
    title: "Catering Services",
    description: "Delight your guests with gourmet cuisine from top-rated catering partners.",
    icon: Utensils,
  },
  {
    title: "Professional Photography",
    description: "Capture every moment with our experienced photography services.",
    icon: Camera,
  },
  {
    title: "Music & Entertainment",
    description: "Set the perfect mood with our diverse entertainment options.",
    icon: Music2,
  },
  {
    title: "Custom Packages",
    description: "Get personalized packages designed to match your budget and preferences.",
    icon: Heart,
  },
];

const Services = () => {
  return (
    <section className="py-16 event-gradient">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-genericpurple mb-4">All-In-One Event Services</h2>
          <p className="text-xl text-genericpurple/90 max-w-3xl mx-auto">
            Everything you need to create the perfect event experience for your guests.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <div
              key={service.title}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="bg-eventPurple-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <service.icon size={24} className="text-eventPurple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
              <p className="text-gray-600">{service.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/services">
            <button className="bg-black hover:bg-eventPurple-100 text-eventPurple-600 font-medium py-3 px-8 rounded-md transition-colors event-button-secondary">
              View All Services
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Services;
