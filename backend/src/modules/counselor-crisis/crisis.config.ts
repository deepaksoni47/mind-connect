export const crisisMessages = {
  resource_push:
    "If you are in immediate danger, please contact your local emergency number. You can also reach a crisis hotline or local support service in your area. If you are in the U.S., you can call or text 988. If you are elsewhere, you can visit iasp.info/resources/Crisis_Centres to find local options.",
  safety_message:
    "Your safety matters. If you feel at risk right now, please pause and reach out to local emergency services or a crisis hotline. You deserve support, and help is available.",
} as const;

export type CrisisActionType =
  | keyof typeof crisisMessages
  | "freeze_chat"
  | "alert_supervisor";
