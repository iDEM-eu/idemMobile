import Platform from "@customTypes/platform";
import uuid from "react-native-uuid";
export const defaultPlatforms: Platform[] = [
    { id: uuid.v4().toString(), label: 'Decidim Barcelona', url: 'https://www.decidim.barcelona', webview: false },
    { id: uuid.v4().toString(), label: 'Limerick MyPoint', url: 'https://mypoint.limerick.ie/en', webview: false },
    { id: uuid.v4().toString(), label: 'Clare YourSay', url: 'https://yoursay.clarecoco.ie', webview: false }
  ];