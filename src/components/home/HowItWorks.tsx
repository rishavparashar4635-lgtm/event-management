
import { Link } from "react-router-dom";

const steps = [
  {
    number: "1",
    title: "Tell Us Your Vision",
    description:
      "Share your event details, guest count, and preferences to help us understand your needs.",
  },
  {
    number: "2",
    title: "Choose Your Services",
    description:
      "Select from our premium venues, caterers, photographers, and other essential services.",
  },
  {
    number: "3",
    title: "Enjoy Your Event",
    description:
      "Relax and enjoy while we handle all the details to make your event perfect.",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-16 event-gradient">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-black mb-4">How It Works</h2>
          <p className="text-xl text-black/90 max-w-3xl mx-auto">
            Our streamlined process makes event planning simple and stress-free.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.title} className="text-center">
              <div className="bg-black/20 rounded-full w-20 h-20 mx-auto flex items-center justify-center mb-4">
                <span className="text-3xl font-bold text-black">{step.number}</span>
              </div>
              <h3 className="text-xl font-bold text-black mb-2">{step.title}</h3>
              <p className="text-black/90">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/book">
            <button className="bg-black hover:bg-eventPurple-100 text-eventPurple-600 font-medium py-3 px-8 rounded-md transition-colors">
              Start Planning
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
