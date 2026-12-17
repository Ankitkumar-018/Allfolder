export interface VoiceOption {
  value: string;
  label: string;
  gender: "female" | "male";
}

export const VOICES_BY_LANGUAGE: Record<string, VoiceOption[]> = {
  hindi: [
    { value: "hi-female-1", label: "Priyamvada — Female (Hindi)", gender: "female" },
    { value: "hi-male-1", label: "Pratham — Male (Hindi)", gender: "male" },
  ],
  hinglish: [
    { value: "hi-female-1", label: "Priyamvada — Female (Hindi, recommended)", gender: "female" },
    { value: "hi-male-1", label: "Pratham — Male (Hindi, recommended)", gender: "male" },
    { value: "kokoro-female-1", label: "Kokoro — Female (English accent)", gender: "female" },
    { value: "kokoro-male-1", label: "Kokoro — Male (English accent)", gender: "male" },
  ],
  english: [
    { value: "default", label: "Default (Kokoro Female)", gender: "female" },
    { value: "kokoro-female-1", label: "Kokoro — Female", gender: "female" },
    { value: "kokoro-male-1", label: "Kokoro — Male", gender: "male" },
  ],
};

export function voicesForLanguage(language: string): VoiceOption[] {
  return VOICES_BY_LANGUAGE[language] ?? VOICES_BY_LANGUAGE.english;
}
