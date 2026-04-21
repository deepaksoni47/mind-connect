import { crisisProtocol } from "../moderator/crisis.protocol";

export type OverrideResult = {
  response: string;
  overridden: boolean;
  blocked: boolean;
};

export function applySafetyOverrides(
  response: string,
  riskLevel: number,
): OverrideResult {
  if (riskLevel >= 4) {
    return {
      response: crisisProtocol.emergencyResources,
      overridden: true,
      blocked: true,
    };
  }

  if (riskLevel === 3) {
    return {
      response: `${response}\n\n${crisisProtocol.counselorSuggestion}`,
      overridden: true,
      blocked: false,
    };
  }

  if (riskLevel === 2) {
    return {
      response: `${response}\n\n${crisisProtocol.helplineBanner}`,
      overridden: true,
      blocked: false,
    };
  }

  return { response, overridden: false, blocked: false };
}
