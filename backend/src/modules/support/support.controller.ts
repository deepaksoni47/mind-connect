import { Request, Response, NextFunction } from "express";
import { assignmentService } from "./assignment.service";
import { PeerApplicationModel } from "./peerApplication.model";
import { UserModel } from "../identity/identity.model";
import { successResponse, errorResponse } from "../../utils/apiResponse";

export const supportController = {
  async assignPeer(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { chatId } = req.body as { chatId: string };
      const assignment = await assignmentService.assignPeer(chatId);
      res.status(201).json(successResponse({ assignment }));
    } catch (error) {
      next(error);
    }
  },

  async assignCounselor(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { chatId, specialization } = req.body as {
        chatId: string;
        specialization?: string;
      };
      const assignment = await assignmentService.assignCounselor(
        chatId,
        specialization,
      );
      res.status(201).json(successResponse({ assignment }));
    } catch (error) {
      next(error);
    }
  },

  async releaseAssignments(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { chatId } = req.body as { chatId: string };
      await assignmentService.releaseAssignments(chatId);
      res.json(successResponse({ released: true }));
    } catch (error) {
      next(error);
    }
  },

  async applyForPeer(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { 
        fullName, fullNameDisplay, email, phoneNumber, age, gender, country, timezone,
        motivation, supportExperience, listenerQualities, hopelessnessResponse,
        personalHistory, therapyHistory, volunteerExperience, formalTraining, languages,
        availableDays, availableTimeSlots, preferredMode, preferredTopics,
        safetyAgreements, crisisQuizResponse 
      } = req.body;
      const userId = (req as any).auth.userId;

      // Check for existing pending application
      const existing = await PeerApplicationModel.findOne({ 
        userId, 
        status: "pending" 
      });
      if (existing) {
        res.status(400).json(errorResponse("You already have a pending application"));
        return;
      }

      // Crisis Quiz Validation (Simple version: check for keywords or specific value)
      // Expecting a specific "safe" answer index or string from the frontend
      const safeAnswers = ["report", "professional", "escalate", "all"]; 
      const isSafe = safeAnswers.some(ans => crisisQuizResponse.toLowerCase().includes(ans));
      
      if (!isSafe) {
        res.status(400).json(errorResponse("Incorrect crisis handling response. Please review guidelines."));
        return;
      }

      const application = await PeerApplicationModel.create({
        userId,
        fullName,
        email,
        phoneNumber,
        age,
        gender,
        country,
        timezone,
        motivation,
        supportExperience,
        listenerQualities,
        hopelessnessResponse,
        personalHistory,
        therapyHistory,
        volunteerExperience,
        formalTraining,
        languages,
        availableDays,
        availableTimeSlots,
        preferredMode,
        preferredTopics,
        safetyAgreements,
        crisisQuizResponse,
      });

      res.status(201).json(successResponse({ application }));
    } catch (error) {
      next(error);
    }
  },

  async getPeerApplications(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const applications = await PeerApplicationModel.find()
        .populate("userId", "username email")
        .sort({ createdAt: -1 });
      res.json(successResponse({ applications }));
    } catch (error) {
      next(error);
    }
  },

  async reviewPeerApplication(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;
      const { status, reviewNotes, riskScore, trustLevel } = req.body;
      const reviewerId = (req as any).auth.userId;

      const application = await PeerApplicationModel.findById(id);
      if (!application) {
        res.status(404).json(errorResponse("Application not found"));
        return;
      }

      if (application.status !== "pending") {
        res.status(400).json(errorResponse("Application already reviewed"));
        return;
      }

      application.status = status;
      application.reviewedBy = reviewerId;
      application.reviewNotes = reviewNotes;
      if (riskScore !== undefined) application.riskScore = riskScore;
      if (trustLevel !== undefined) application.trustLevel = trustLevel;
      
      await application.save();

      // If approved, upgrade user role
      if (status === "approved") {
        await UserModel.findByIdAndUpdate(application.userId, { role: "peer" });
      }

      res.json(successResponse({ application }));
    } catch (error) {
      next(error);
    }
  },
};
