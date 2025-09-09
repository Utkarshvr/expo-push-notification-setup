import { Text, View } from "react-native";
import { usePushNotifications } from "../hooks/usePushNotifications";

export default function Index() {
  const { expoPushToken, notification } = usePushNotifications();
  const data = JSON.stringify(notification, null, 2);

  console.log(expoPushToken);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 64,
      }}
    >
      <Text>Token: {expoPushToken}</Text>
      <Text>{data}</Text>
    </View>
  );
}
