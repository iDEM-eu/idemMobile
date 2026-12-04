import Platform from "@customTypes/platform";
import uuid from "react-native-uuid";
export const defaultPlatforms: Platform[] = [
    { id: uuid.v4().toString(), label: 'Decidim Barcelona', url: 'https://www.decidim.barcelona', webview: false },
    { id: uuid.v4().toString(), label: 'Bologna Partecipa', url: 'https://www.comune.bologna.it/partecipa', webview: false }
  ];
