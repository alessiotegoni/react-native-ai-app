import { MODEL_IMAGE_LIMITS, MODELS } from "@/config/api";
import { ai } from "@/core/server/ai";
import { log } from "@/core/server/log";
import { z } from "zod";

const schema = z
  .object({
    prompt: z.string().min(1, "Prompt is required and cannot be empty"),
    images_base64: z
      .array(z.string())
      .min(1, "At least one reference image is required"),
    model: z.enum(MODELS),
  })
  .refine(
    (data) => data.images_base64.length <= MODEL_IMAGE_LIMITS[data.model],
    { message: "Too many reference images for this model", path: ["images_base64"] },
  );

export const POST = async (request: Request) => {
  try {
    const body = await request.json();
    const { prompt, images_base64, model } = schema.parse(body);

    log.info("text-and-image-to-image", {
      prompt,
      model,
      imageCount: images_base64.length,
    });

    const result = await ai.generateFromTextAndImage(
      prompt,
      images_base64,
      model,
    );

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
    log.error("text-and-image-to-image", e.message);
    return Response.json({ error: e.message }, { status: 500 });
  }
};
