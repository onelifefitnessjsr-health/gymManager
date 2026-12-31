import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function useLandingMotion(scope) {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".life-intro > *, .life-offer > *", { y: 18, opacity: 0, duration: 0.58, stagger: 0.07, ease: "power3.out" });
      const photo = scope.current.querySelector("[data-slide]");
      if (photo) {
        gsap.fromTo(photo, { x: -64, opacity: 0 }, {
          x: 0, opacity: 1, ease: "power2.out",
          scrollTrigger: { trigger: photo, start: "top bottom", end: "center 65%", scrub: true },
        });
        gsap.fromTo(photo, { opacity: 1 }, {
          opacity: 0.2, immediateRender: false,
          scrollTrigger: { trigger: photo, start: "bottom 35%", end: "bottom top", scrub: true },
        });
      }
      const story = scope.current.querySelector("[data-reveal]");
      gsap.from(story.children, { opacity: 0.1, stagger: 0.06, scrollTrigger: {
        trigger: story, start: "top 95%", end: "bottom 68%", scrub: true,
      } });
    });
    return () => media.revert();
  }, { scope });
}
