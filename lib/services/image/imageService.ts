import { imageGenerationService } from "./imageGenerationService";
import { imageRetrievalService } from "./imageRetrievalService";
import { qwenImageService } from "./qwenImageService";

export const imageService = {
  ...imageGenerationService,
  ...imageRetrievalService,
  ...qwenImageService,
};

export { imageGenerationService, imageRetrievalService };
