import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function useLandingMotion(scope) {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".life-intro > *", { y: 18, opacity: 0, duration: 0.58, stagger: 0.07, ease: "power3.out" });
      const photo = scope.current.querySelector("[data-scale]");
      gsap.fromTo(photo, { scale: 0.8 }, {
        scale: 1, ease: "none", scrollTrigger: { trigger: photo, start: "top bottom", end: "center 65%", scrub: true },
      });
      gsap.to(photo, { opacity: 0.2, scrollTrigger: { trigger: photo, start: "bottom 35%", end: "bottom top", scrub: true } });
      const story = scope.current.querySelector("[data-reveal]");
      gsap.from(story.children, { opacity: 0.1, stagger: 0.06, scrollTrigger: {
        trigger: story, start: "top 95%", end: "bottom 68%", scrub: true,
      } });
    });
    return () => media.revert();
  }, { scope });
}
