
import MainLayout from "@/components/layout/MainLayout";
import Hero from "@/components/home/Hero";
import EventTypes from "@/components/home/EventTypes";
import Services from "@/components/home/Services";
import HowItWorks from "@/components/home/HowItWorks";

const HomePage = () => {
  return (
    <MainLayout>
      <Hero />
      <EventTypes />
      <Services />
      <HowItWorks />
    </MainLayout>
  );
};

export default HomePage;
