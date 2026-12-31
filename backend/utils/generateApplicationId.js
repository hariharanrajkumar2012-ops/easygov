import { randomBytes } from "node:crypto";

export default function generateApplicationId() {
  return `EG-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
}
