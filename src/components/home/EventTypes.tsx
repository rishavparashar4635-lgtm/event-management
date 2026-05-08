
import { Link } from "react-router-dom";

const eventTypes = [
  {
    title: "Weddings",
    image: "/lovable-uploads/images.jpeg",
    description: "Create the wedding of your dreams with our all-inclusive packages.",
    link: "/events/weddings",
  },
  {
    title: "Corporate Events",
    image: "/lovable-uploads/corporateEventImage.png",
    description: "Impress clients and motivate teams with professional event planning.",
    link: "/events/corporate",
  },
  {
    title: "Birthday Celebrations",
    image: "/lovable-uploads/birthdayImage.webp",
    description: "Celebrate special milestones with personalized birthday packages.",
    link: "/events/birthdays",
  },
];

const EventTypes = () => {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Celebrate Every Occasion</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Whatever your event, we have the perfect venues and services to make it special.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {eventTypes.map((event) => (
            <div key={event.title} className="event-card">
              <div className="h-48 overflow-hidden">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">{event.title}</h3>
                <p className="text-gray-600 mb-4">{event.description}</p>
                <Link
                  to={event.link}
                  className="text-eventPurple-600 hover:text-eventPurple-700 font-medium inline-flex items-center"
                >
                  Learn More
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 ml-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EventTypes;
