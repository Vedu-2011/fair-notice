import { shareImage, SHARE_SIZE } from "@/components/og/share-image";
import { getMessages } from "@/messages";

export const alt = getMessages("en").common.share.alt;
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage("en");
}
