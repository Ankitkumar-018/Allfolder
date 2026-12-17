export type Language = "english" | "hindi" | "hinglish";

export type ProjectStatus =
  | "draft"
  | "analyzing_script"
  | "creating_slide_plan"
  | "generating_slides"
  | "generating_voice"
  | "building_timeline"
  | "rendering"
  | "completed"
  | "failed";

export interface ScriptInput {
  script: string;
  language: Language;
  style: string;
}

export interface SlidePlanItem {
  slideNumber: number;
  title: string;
  scriptStart: number;
  scriptEnd: number;
  narration: string;
  visualType: "title" | "content" | "comparison" | "closing";
}

export interface SlidePlan {
  title: string;
  language: Language;
  slides: SlidePlanItem[];
}

export interface TimelineAction {
  time: number;
  type: "cursor" | "highlight" | "zoom" | "emphasis" | "fade";
  target: string;
}

export interface TimelineEntry {
  slide: number;
  duration: number;
  audio: string;
  actions: TimelineAction[];
  nextSlide: number | null;
}
