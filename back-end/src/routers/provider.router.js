import express from "express";
import { getProviders, getProviderById } from "../controllers/provider.controller.js";

const providerRouter = express.Router();

providerRouter.get("/", getProviders);
providerRouter.get("/:id", getProviderById);

export default providerRouter;
