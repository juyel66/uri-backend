import { Router } from "express";
import type { Request, Response } from "express";
import { HTTP_STATUS } from "../constants/httpStatus.js";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: "Project URI Backend Running",
  });
});

export default router;
