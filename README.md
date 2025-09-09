# Expo React Native Push Notifications with FCM Setup Guide

## Prerequisites

- Expo account
- Firebase account
- React Native project initialized with Expo

## Firebase Setup

1. Create a new project or choose an existing one in [Firebase Console](https://console.firebase.google.com/)
2. Add an Android app to your Firebase project:
   - Enter your Android package name (e.g., `com.yourcompany.yourapp`) | Invalid package name won't work
   - Download `google-services.json`

## Project Configuration

### 1. Place Google Services JSON

- Put `google-services.json` in the root of your project
- Alternative location: `/android/app/google-services.json`

### 2. Configure app.json

```json
{
  "expo": {
    "name": "Your App Name",
    "android": {
      "package": "com.yourcompany.yourapp",
      "googleServicesFile": "./google-services.json"
    }
  }
}
```

### 3. Download Firebase Admin Private Key

1. Go to Firebase Console → Project Settings → Service Accounts
2. Click "Generate New Private Key"
3. Save the JSON file securely (never commit to repository)
4. Upload it to credentials in expo project

## Installation

```bash
npx expo install expo-notifications
```

## Basic Usage

Create a hook `usePushNotifications`

```typescript
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface UsePushNotificationsResult {
  expoPushToken?: string;
  notification?: Notifications.Notification;
}

export const usePushNotifications = (): UsePushNotificationsResult => {
  const [expoPushToken, setExpoPushToken] = useState<string | undefined>();
  const [notification, setNotification] =
    useState<Notifications.Notification>();

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) =>
      setExpoPushToken(token)
    );

    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        setNotification(notification);
        console.log(notification);
      }
    );

    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(response);
      });

    return () => {
      Notifications.removeNotificationSubscription(notificationListener);
      Notifications.removeNotificationSubscription(responseListener);
    };
  }, []);

  return {
    expoPushToken,
    notification,
  };
};

async function registerForPushNotificationsAsync(): Promise<
  string | undefined
> {
  let token;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Failed to get push token for push notification!");
      return undefined;
    }

    token = (
      await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas.projectId,
      })
    ).data;
  } else {
    console.log("Must use physical device for Push Notifications");
  }

  return token;
}
```

## Testing Notifications

Send a test notification using the [Expo Notification Tool](https://expo.dev/notifications):

## Important Notes

- Keep `google-services.json` and Firebase private key secure
- Never commit sensitive credentials to version control
- Use environment variables for API keys
- Test thoroughly on real devices

## Troubleshooting

- Ensure correct package name in both Firebase and `app.json`
- Verify `google-services.json` is in the correct location
- Check Expo build logs for any configuration errors
- Confirm Firebase project settings match your app configuration

## References

- [Setup Push Notifications in your Expo App VIDEO](https://www.youtube.com/watch?v=V-hois8dgM4)
- [Expo Push Notifications Documentation](https://docs.expo.dev/push-notifications/overview/)
- [Firebase Cloud Messaging Documentation](https://firebase.google.com/docs/cloud-messaging)
