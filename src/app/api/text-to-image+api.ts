import { MODELS } from "@/config/api";
import { ai } from "@/core/server/ai";
import { log } from "@/core/server/log";
import { z } from "zod";

const schema = z.object({
  prompt: z.string().min(1, "Prompt is required and cannot be empty"),
  model: z.enum(MODELS),
});

export const POST = async (request: Request) => {
  try {
    const body = await request.json();
    const { prompt, model } = schema.parse(body);

    log.info("text-to-image", { prompt, model });

    const result = await ai.generateFromText(prompt, model);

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
    log.error("text-to-image", e.message);
    return Response.json({ error: e.message }, { status: 500 });
  }
};
