import { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, Check, Clock, Plus } from 'lucide-react';
import { SHOWCASE_STAGES, ShowcaseStage } from '../data/menuData';
import { FloatingPlateIngredients } from './FloatingIngredients';

interface HeroScrollShowcaseProps {
  onAddDish: (dishId: string) => void;
  getDishQuantity: (dishId: string) => number;
  onGoToPreOrder: () => void;
}

export function HeroScrollShowcase({
  onAddDish,
  getDishQuantity,
  onGoToPreOrder,
}: HeroScrollShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.75,
  });

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    if (v < 0.24) setActiveStageIdx(0);
    else if (v < 0.56) setActiveStageIdx(1);
    else if (v < 0.84) setActiveStageIdx(2);
    else setActiveStageIdx(3);
  });

  const stops = [0, 0.14, 0.24, 0.34, 0.48, 0.57, 0.66, 0.80, 0.86, 0.92, 1];

  const rotateZ = useTransform(
    smoothProgress,
    stops,
    [0, 0, 180, 360, 360, 540, 720, 720, 900, 1080, 1080]
  );

  const rotateY = useTransform(
    smoothProgress,
    stops,
    [0, 0, -26, 0, 0, 26, 0, 0, -24, 0, 0]
  );

  const rotateX = useTransform(
    smoothProgress,
    stops,
    [0, 0, 15, 0, 0, 16, 0, 0, 14, 0, 0]
  );

  const translateX = useTransform(
    smoothProgress,
    stops,
    [0, 0, 26, 0, 0, -26, 0, 0, 24, 0, 0]
  );

  const translateY = useTransform(
    smoothProgress,
    stops,
    [0, 0, -22, 0, 0, -22, 0, 0, -20, 0, 0]
  );

  const plateScale = useTransform(
    smoothProgress,
    stops,
    [1, 1, 0.93, 1, 1, 0.93, 1, 1, 0.94, 1, 1]
  );

  const shadowScale = useTransform(
    smoothProgress,
    stops,
    [1, 1, 0.86, 1, 1, 0.86, 1, 1, 0.88, 1, 1]
  );

  const shadowOpacity = useTransform(
    smoothProgress,
    stops,
    [0.24, 0.24, 0.13, 0.24, 0.24, 0.13, 0.24, 0.24, 0.14, 0.24, 0.24]
  );

  const opacityStage0 = useTransform(smoothProgress, [0, 0.19, 0.27], [1, 1, 0]);
  const opacityStage1 = useTransform(smoothProgress, [0.21, 0.29, 0.52, 0.60], [0, 1, 1, 0]);
  const opacityStage2 = useTransform(smoothProgress, [0.54, 0.62, 0.82, 0.88], [0, 1, 1, 0]);
  const opacityStage3 = useTransform(smoothProgress, [0.83, 0.90, 1], [0, 1, 1]);
  const stageOpacities = [opacityStage0, opacityStage1, opacityStage2, opacityStage3];

  const scrollToStage = (stageId: string) => {
    const el = document.getElementById(stageId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const activeStage = SHOWCASE_STAGES[activeStageIdx];

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-12"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-6 space-y-16 lg:space-y-0">
          {/* STAGE 0: HERO SECTION */}
          <div
            id={SHOWCASE_STAGES[0].id}
            className="min-h-[auto] lg:min-h-[82vh] flex flex-col justify-center py-6 lg:py-12"
          >
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#1E4D33] mb-4">
              Fresh Counter Pickup · Authentic South Indian Kitchen
            </p>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-semibold leading-[1.04] tracking-tight text-[#1C1917] text-balance">
              Taste the Tradition, Freshly Made.
            </h1>

            <p className="mt-5 text-lg sm:text-xl text-[#57534E] leading-relaxed max-w-xl">
              Order ahead. Pick up fresh. Enjoy every bite.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#D95D1E] hover:bg-[#BF4D14] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D1E] focus-visible:ring-offset-2"
              >
                <span>Explore Menu</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onGoToPreOrder}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#1E4D33] bg-[#F2ECE1] hover:bg-[#E7DFD1] border border-[#1E4D33]/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D33] focus-visible:ring-offset-2"
              >
                <span>Pre-Order</span>
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-[#1C1917]/10">
              <div className="flex items-center gap-2 text-xs font-medium text-[#1E4D33] mb-2">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fresh Preparation Windows · 15-Minute Pickup Slots</span>
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed tabular-nums">
                Breakfast 7:00 AM – 10:30 AM · Lunch 12:00 PM – 3:00 PM · Dinner 7:00 PM – 10:00 PM
              </p>
            </div>

            <MobilePlateCard
              stage={SHOWCASE_STAGES[0]}
              quantity={getDishQuantity(SHOWCASE_STAGES[0].dishId)}
              onAdd={() => onAddDish(SHOWCASE_STAGES[0].dishId)}
            />
          </div>

          {/* STAGES 1–3: SCROLL-TRIGGERED CULINARY CHAPTERS */}
          <div id="showcase" className="space-y-16 lg:space-y-0">
            {SHOWCASE_STAGES.slice(1).map((stage) => {
              const qty = getDishQuantity(stage.dishId);
              return (
                <article
                  key={stage.id}
                  id={stage.id}
                  className="min-h-[auto] lg:min-h-[78vh] flex flex-col justify-center py-6 lg:py-16 border-t border-[#1C1917]/8 lg:border-t-0"
                >
                  <p className="text-xs font-medium tracking-wide text-[#1E4D33] mb-3">
                    {stage.chapterNumber}. {stage.kicker}
                  </p>

                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.08] text-[#1C1917] text-balance">
                    {stage.title}
                  </h2>

                  <p className="mt-3 text-base sm:text-lg font-medium text-[#D95D1E]">
                    {stage.subtitle}
                  </p>

                  <p className="mt-4 text-[15px] sm:text-base text-[#57534E] leading-relaxed max-w-lg">
                    {stage.description}
                  </p>

                  <ul className="mt-6 space-y-2 text-sm text-[#1C1917]/85">
                    {stage.highlightNotes.map((note) => (
                      <li key={note} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#1E4D33] shrink-0" aria-hidden="true" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onAddDish(stage.dishId)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#1C1917] bg-[#F2ECE1] hover:bg-[#E7DFD1] border border-[#1C1917]/12 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D1E]"
                    >
                      <Plus className="w-4 h-4 text-[#D95D1E]" aria-hidden="true" />
                      <span>
                        {qty > 0
                          ? `Added to Tray (${qty})`
                          : `Pre-Order ${stage.title.split(' ').slice(-2).join(' ')}`}
                      </span>
                    </button>
                    <span className="text-xs text-[#57534E]">{stage.mealTiming}</span>
                  </div>

                  <MobilePlateCard
                    stage={stage}
                    quantity={qty}
                    onAdd={() => onAddDish(stage.dishId)}
                  />
                </article>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN (DESKTOP): STICKY 3D ROTATING PLATE STAGE */}
        <div className="hidden lg:block lg:col-span-6 relative self-stretch">
          <div className="sticky top-20 h-[calc(100vh-5.5rem)] flex flex-col items-center justify-center">
            <div
              className="relative w-[420px] xl:w-[465px] aspect-square flex items-center justify-center"
              style={{ perspective: '1400px' }}
            >
              <FloatingPlateIngredients />

              <motion.div
                style={
                  prefersReduced
                    ? undefined
                    : {
                        scale: shadowScale,
                        opacity: shadowOpacity,
                        x: translateX,
                      }
                }
                className="absolute inset-6 rounded-full bg-[#1C1917] blur-2xl translate-y-6 pointer-events-none"
                aria-hidden="true"
              />

              <motion.div
                style={
                  prefersReduced
                    ? undefined
                    : {
                        rotateZ,
                        rotateY,
                        rotateX,
                        x: translateX,
                        y: translateY,
                        scale: plateScale,
                        transformStyle: 'preserve-3d',
                      }
                }
                className="relative w-full h-full rounded-full p-2.5 bg-gradient-to-br from-[#FCFBF8] via-[#F0EAE0] to-[#DDD4C4] plate-shadow"
              >
                <div className="relative w-full h-full rounded-full overflow-hidden bg-[#F5F1E9] ring-1 ring-black/8 shadow-[inset_0_4px_14px_rgba(0,0,0,0.08)]">
                  {SHOWCASE_STAGES.map((stage, idx) => (
                    <motion.div
                      key={stage.id}
                      style={{
                        opacity: prefersReduced
                          ? idx === activeStageIdx
                            ? 1
                            : 0
                          : stageOpacities[idx],
                      }}
                      className="absolute inset-0 w-full h-full"
                    >
                      <img
                        src={stage.image}
                        alt={stage.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        style={{
                          objectPosition: stage.platePosition,
                          transform: `scale(${stage.plateZoom})`,
                        }}
                      />
                    </motion.div>
                  ))}

                  <div
                    className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-black/5 via-transparent to-white/25"
                    aria-hidden="true"
                  />
                </div>
              </motion.div>
            </div>

            <div className="mt-6 flex flex-col items-center text-center">
              <div className="flex items-center gap-2 text-xs text-[#57534E]">
                <span className="font-medium text-[#1E4D33]">
                  {activeStage.chapterNumber} / 04
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#1C1917]">{activeStage.title}</span>
              </div>

              <div className="mt-3 flex items-center gap-1.5 p-1 bg-[#F2ECE1] rounded-lg border border-[#1C1917]/8">
                {SHOWCASE_STAGES.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => scrollToStage(st.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                      activeStageIdx === idx
                        ? 'bg-white text-[#1C1917] shadow-sm'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {st.chapterNumber}. {st.title.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MobilePlateCard({
  stage,
  quantity,
  onAdd,
}: {
  stage: ShowcaseStage;
  quantity: number;
  onAdd: () => void;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, rotateY: -20, rotateZ: -24, scale: 0.94 }}
      whileInView={{ opacity: 1, rotateY: 0, rotateZ: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      className="lg:hidden mt-8 flex flex-col items-center"
      style={{ perspective: '900px' }}
    >
      <div className="relative w-72 sm:w-80 aspect-square rounded-full p-2 bg-gradient-to-br from-[#FCFBF8] via-[#F0EAE0] to-[#DDD4C4] plate-shadow">
        <div className="w-full h-full rounded-full overflow-hidden bg-[#F5F1E9] ring-1 ring-black/8">
          <img
            src={stage.image}
            alt={stage.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              objectPosition: stage.platePosition,
              transform: `scale(${stage.plateZoom})`,
            }}
          />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 text-xs text-[#57534E]">
        <span className="font-medium text-[#1C1917]">{stage.title}</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={onAdd}
          className="font-semibold text-[#D95D1E] hover:underline cursor-pointer"
        >
          {quantity > 0 ? `In Tray (${quantity})` : '+ Add to Tray'}
        </button>
      </div>
    </motion.div>
  );
}
