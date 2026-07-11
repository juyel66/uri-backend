import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { ParsedQs } from "qs";
import type { ZodType } from "zod";

type RequestSchema = Partial<Record<"body" | "params" | "query", ZodType>>;

export const validateRequest =
  (schema: RequestSchema): RequestHandler =>
  (req, _res, next) => {
    if (schema.body) {
      req.body = schema.body.parse(req.body);
    }

    if (schema.params) {
      req.params = schema.params.parse(req.params) as ParamsDictionary;
    }

    if (schema.query) {
      req.query = schema.query.parse(req.query) as ParsedQs;
    }

    next();
  };
