import gym from "@/config/gym.config";

export const phone = gym.contact.phone.replace(/\D/g, "");
export const whatsapp = "https://wa.me/" + phone;
export { priceText as rupees } from "@/utils/plans";
export function enquiryUrl(data, categories) {
  const category = categories.find(item => item.id === data.get("cat"));

  const message = [
    "Hi " + gym.name + ", I’d like to visit.",
    "Name: " + data.get("name").trim(),
    "Phone: " + data.get("phone").trim(),
    "Membership: " + (category?.name || "Not sure yet"),
    "Goal: " + (data.get("goal") || "Not sure yet"),
    data.get("message").trim(),
  ].filter(Boolean).join("\n");
  return whatsapp + "?text=" + encodeURIComponent(message);
}
