import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Award,
  Users,
  BookOpen,
  ShieldCheck,
  Smartphone,
  Megaphone,
  MessageCircle,
  Calendar,
  CheckCircle2,
  Network,
  Sparkles,
  Heart,
  Briefcase,
  GraduationCap,
  ClipboardList,
  Send,
  UserCheck,
  Rocket,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const trainingItems = [
  { icon: Award, title: "Civic Ambassador Certification Course", desc: "Complete an accredited civic leadership program." },
  { icon: Users, title: "Leadership & Community Engagement", desc: "Build skills to mobilize and inspire your peers." },
  { icon: BookOpen, title: "Civic Education Modules", desc: "Master core voter rights and democratic principles." },
  { icon: ShieldCheck, title: "Digital Literacy & Misinformation Awareness", desc: "Learn to identify and counter false narratives online." },
  { icon: Smartphone, title: "Practical DoorashoKaab Platform Training", desc: "Hands-on training to use and promote the platform." },
];

const ambassadorTasks = [
  { icon: Megaphone, title: "Lead peer-to-peer civic education sessions" },
  { icon: Sparkles, title: "Promote DoorashoKaab in local communities" },
  { icon: Calendar, title: "Organize youth discussions and awareness events" },
  { icon: ShieldCheck, title: "Counter misinformation with verified information" },
  { icon: MessageCircle, title: "Collect community feedback and insights" },
  { icon: Network, title: "Coordinate through the ambassador network" },
];

const benefits = [
  { icon: GraduationCap, title: "Gain leadership skills", desc: "Develop real-world leadership and communication abilities." },
  { icon: Award, title: "Receive certified training", desc: "Earn recognized certificates to boost your CV." },
  { icon: Network, title: "Join a national youth network", desc: "Connect with passionate young leaders across Somalia." },
  { icon: Heart, title: "Support democracy and peace", desc: "Make a real impact in strengthening civic values." },
  { icon: Briefcase, title: "Build experience for the future", desc: "Open doors to future career and study opportunities." },
];

const eligibility = [
  "Somali youth aged 18–35",
  "Interested in civic education and community work",
  "Basic smartphone/social media skills",
  "Willing to commit time for training and outreach",
];

const applySteps = [
  { icon: ClipboardList, title: "Fill out the online application form", desc: "Complete a short form with your basic information." },
  { icon: Send, title: "Submit a short motivation statement", desc: "Tell us why you want to be an ambassador." },
  { icon: UserCheck, title: "Wait for selection and confirmation", desc: "Our team reviews applications and confirms candidates." },
  { icon: Rocket, title: "Attend training if selected", desc: "Join the certification program and begin your journey." },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export default function Ambassadors() {
  useDocumentMeta({
    title: "Digital Civic Ambassadors — DoorashoKaab",
    description:
      "Join the DoorashoKaab Digital Civic Ambassadors Program. Empowering Somali youth to lead civic education, voter awareness, and democratic participation.",
  });

  return (
    <Layout>
      {/* Hero */}
      <HeroSection className="py-20 lg:py-28">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-1.5 text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            <span>Youth-Led Civic Movement</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-5">
            Digital Civic Ambassadors
          </h1>
          <p className="text-xl md:text-2xl font-medium text-white/90 mb-4">
            Young volunteers leading civic education and voter awareness across Somalia.
          </p>
          <p className="text-base md:text-lg text-white/80 mb-8 max-w-2xl">
            The DoorashoKaab Digital Civic Ambassadors Program empowers youth to educate
            communities, promote democratic participation, and support responsible use of the
            DoorashoKaab platform.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="hero">
              <a href="#apply">
                Apply Now <ArrowRight className="ml-1" />
              </a>
            </Button>
            <Button asChild size="lg" variant="hero-outline">
              <a href="#about">Learn More</a>
            </Button>
          </div>
        </motion.div>
      </HeroSection>

      {/* About */}
      <section id="about" className="py-16 lg:py-24">
        <div className="container-app">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Who Are Digital Civic Ambassadors?
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Digital Civic Ambassadors are youth under the age of 35 who are passionate about
              civic engagement, community development, and democratic participation. They actively
              engage peers in civic education, raise awareness of electoral rights, and promote
              the DoorashoKaab platform using online tools and grassroots outreach.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Training */}
      <section className="py-16 lg:py-24 bg-muted/40">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Training & Capacity Building</h2>
            <p className="text-muted-foreground">
              Comprehensive training to equip ambassadors with the skills they need.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trainingItems.map((item, i) => (
              <motion.div
                key={item.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <Card className="h-full hover:shadow-elevation-3 transition-all duration-300 hover:-translate-y-1 border-border/60">
                  <CardContent className="p-6">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What Ambassadors Do */}
      <section className="py-16 lg:py-24">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Do Ambassadors Do?</h2>
            <p className="text-muted-foreground">
              Driving change through education, outreach, and community action.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ambassadorTasks.map((task, i) => (
              <motion.div
                key={task.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="group flex items-start gap-4 p-5 rounded-xl border border-border/60 bg-card hover:border-primary/40 hover:shadow-elevation-2 transition-all"
              >
                <div className="h-11 w-11 shrink-0 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
                  <task.icon className="h-5 w-5" />
                </div>
                <p className="font-medium pt-1.5">{task.title}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 lg:py-24 bg-muted/40">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Join the Program?</h2>
            <p className="text-muted-foreground">
              Grow personally, professionally, and as a leader in your community.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((b, i) => (
              <motion.div
                key={b.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                transition={{ duration: 0.4, delay: i * 0.07 }}
              >
                <Card className="h-full hover:shadow-elevation-3 transition-all duration-300 hover:-translate-y-1 border-border/60 overflow-hidden relative">
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-secondary" />
                  <CardContent className="p-6">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <b.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{b.title}</h3>
                    <p className="text-sm text-muted-foreground">{b.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility */}
      <section className="py-16 lg:py-24">
        <div className="container-app">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Who Can Apply?</h2>
              <p className="text-muted-foreground mb-6">
                We welcome enthusiastic young Somalis ready to make a difference.
              </p>
            </motion.div>
            <motion.ul
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-4"
            >
              {eligibility.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border/60 hover:border-primary/40 transition-colors"
                >
                  <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
      </section>

      {/* How to Apply */}
      <section className="py-16 lg:py-24 bg-muted/40">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How to Apply</h2>
            <p className="text-muted-foreground">
              A simple four-step journey to becoming an ambassador.
            </p>
          </div>
          <div className="relative max-w-4xl mx-auto">
            {/* connector line */}
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/40 via-secondary/40 to-primary/40 -translate-x-1/2" />
            <div className="space-y-8 md:space-y-12">
              {applySteps.map((step, i) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className={`flex flex-col md:flex-row items-center gap-6 ${
                    i % 2 === 1 ? "md:flex-row-reverse" : ""
                  }`}
                >
                  <div className="flex-1 w-full">
                    <Card className="hover:shadow-elevation-3 transition-shadow border-border/60">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                            <step.icon className="h-5 w-5" />
                          </div>
                          <span className="text-sm font-semibold text-primary">
                            STEP {i + 1}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold mb-1">{step.title}</h3>
                        <p className="text-sm text-muted-foreground">{step.desc}</p>
                      </CardContent>
                    </Card>
                  </div>
                  <div className="hidden md:flex h-14 w-14 shrink-0 rounded-full bg-primary text-primary-foreground items-center justify-center text-xl font-bold shadow-elevation-3 z-10">
                    {i + 1}
                  </div>
                  <div className="flex-1 hidden md:block" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="apply" className="py-16 lg:py-24">
        <div className="container-app">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-3xl gradient-hero text-white p-10 md:p-16 text-center shadow-elevation-3"
          >
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4), transparent 40%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.3), transparent 40%)",
              }}
            />
            <div className="relative z-10 max-w-3xl mx-auto">
              <div className="inline-flex h-16 w-16 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 items-center justify-center mb-6">
                <Rocket className="h-8 w-8" />
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-5">
                Become a Digital Civic Ambassador Today!
              </h2>
              <p className="text-lg md:text-xl text-white/90 mb-8">
                Help educate your community, promote informed participation, and strengthen
                democracy in Somalia.
              </p>
              <Button asChild size="xl" variant="hero">
                <Link to="/contact">
                  Apply Now <ArrowRight className="ml-1" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
