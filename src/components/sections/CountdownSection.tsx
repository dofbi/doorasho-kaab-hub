import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

interface CountdownSectionSettings {
  target_date?: string;
  event_name?: string;
  event_name_so?: string;
  background_color?: string;
  show_seconds?: boolean;
}

interface CountdownSectionProps {
  title: string | null;
  content: string | null;
  settings: CountdownSectionSettings;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function CountdownSection({ title, content, settings }: CountdownSectionProps) {
  const { language } = useLanguage();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isPast, setIsPast] = useState(false);

  const eventName = language === 'so' 
    ? (settings.event_name_so || settings.event_name) 
    : settings.event_name;

  useEffect(() => {
    if (!settings.target_date) return;

    const calculateTimeLeft = () => {
      const targetDate = new Date(settings.target_date!).getTime();
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setIsPast(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setIsPast(false);
      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [settings.target_date]);

  if (!settings.target_date) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          <p className="text-muted-foreground">No target date set.</p>
        </div>
      </section>
    );
  }

  const labels = {
    days: language === 'so' ? 'Maalmo' : 'Days',
    hours: language === 'so' ? 'Saacadood' : 'Hours',
    minutes: language === 'so' ? 'Daqiiqo' : 'Minutes',
    seconds: language === 'so' ? 'Ilbiriqsiyo' : 'Seconds',
  };

  const timeUnits = [
    { value: timeLeft.days, label: labels.days },
    { value: timeLeft.hours, label: labels.hours },
    { value: timeLeft.minutes, label: labels.minutes },
    ...(settings.show_seconds !== false ? [{ value: timeLeft.seconds, label: labels.seconds }] : []),
  ];

  return (
    <section 
      className="py-16 md:py-24 text-primary-foreground"
      style={{ backgroundColor: settings.background_color || 'hsl(var(--primary))' }}
    >
      <div className="max-w-7xl mx-auto px-4 text-center">
        {title && <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>}
        {content && (
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            {content}
          </p>
        )}
        
        {eventName && (
          <p className="text-lg font-medium mb-8 opacity-80">{eventName}</p>
        )}

        {isPast ? (
          <div className="text-2xl font-bold">
            {language === 'so' ? 'Dhacdadii waa dhamaatay!' : 'The event has passed!'}
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-4 md:gap-8">
            {timeUnits.map((unit, index) => (
              <div key={index} className="flex flex-col items-center">
                <div className="bg-background/20 backdrop-blur-sm rounded-lg p-4 md:p-6 min-w-[80px] md:min-w-[120px]">
                  <span className="text-4xl md:text-6xl font-bold tabular-nums">
                    {String(unit.value).padStart(2, '0')}
                  </span>
                </div>
                <span className="mt-2 text-sm md:text-base font-medium opacity-80">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
