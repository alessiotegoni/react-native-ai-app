import { MODELS } from "@/config/api";
import { ai } from "@/core/server/ai";
import { log } from "@/core/server/log";
import { z } from "zod";

const contentPartSchema = z.union([
  z.object({ text: z.string() }),
  z.object({
    inline_data: z.object({
      mime_type: z.string(),
      data: z.string(),
    }),
    thought_signature: z.string().optional(),
  }),
]);

const schema = z.object({
  contents: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        parts: z.array(contentPartSchema).min(1),
      }),
    )
    .min(1, "Contents must have at least one turn"),
  model: z.enum(MODELS),
});

export const POST = async (request: Request) => {
  try {
    const body = await request.json();
    const { contents, model } = schema.parse(body);

    log.info("multi-turn-generate", {
      model,
      turnCount: contents.length,
    });

    const result = await ai.generateFromContents(contents, model);

    if (!result.success) {
      return Response.json(
        { success: false, error: result.error, retryable: result.retryable },
        { status: result.httpStatus },
      );
    }

    return Response.json({
      imageData: result.imageData,
      thoughtSignature: result.thoughtSignature,
    });
  } catch (e: any) {
    log.error("multi-turn-generate", e.message);
    return Response.json({ error: e.message }, { status: 500 });
  }
};
