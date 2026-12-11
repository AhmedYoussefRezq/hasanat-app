package com.hasanat.adhkar;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "PrayerNative")
public class PrayerPlugin extends Plugin {

    @PluginMethod
    public void applyConfig(PluginCall call) {
        Context context = getContext();
        SharedPreferences.Editor editor = PrayerPrefs.get(context).edit();

        editor.putString(PrayerPrefs.KEY_CITY, call.getString(PrayerPrefs.KEY_CITY, "القاهرة"));

        Double latitude = call.getDouble("latitude");
        Double longitude = call.getDouble("longitude");
        editor.putFloat(PrayerPrefs.KEY_LAT, latitude == null ? 30.0444f : latitude.floatValue());
        editor.putFloat(PrayerPrefs.KEY_LON, longitude == null ? 31.2357f : longitude.floatValue());

        editor.putString(PrayerPrefs.KEY_METHOD, call.getString("method", "Egyptian"));

        boolean countdown = call.getBoolean("countdown", false);
        boolean allowed = notificationsEnabled(context);
        editor.putBoolean(PrayerPrefs.KEY_COUNTDOWN, countdown && allowed);
        editor.apply();

        if (countdown && allowed) {
            PrayerCountdownService.start(context);
        } else {
            PrayerCountdownService.stop(context);
        }

        JSObject result = new JSObject();
        result.put("running", countdown && allowed);
        result.put("notificationsEnabled", allowed);
        call.resolve(result);
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        Context context = getContext();
        boolean allowed = notificationsEnabled(context);

        JSObject result = new JSObject();
        result.put("running", PrayerPrefs.countdown(context) && allowed);
        result.put("notificationsEnabled", allowed);
        call.resolve(result);
    }

    @PluginMethod
    public void openNotificationSettings(PluginCall call) {
        Context context = getContext();
        Intent intent;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            intent.putExtra(Settings.EXTRA_APP_PACKAGE, context.getPackageName());
        } else {
            intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + context.getPackageName()));
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        context.startActivity(intent);
        call.resolve();
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        Context context = getContext();
        Intent intent;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            intent.setData(Uri.parse("package:" + context.getPackageName()));
        } else {
            intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + context.getPackageName()));
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        context.startActivity(intent);
        call.resolve();
    }

    private boolean notificationsEnabled(Context context) {
        return NotificationManagerCompat.from(context).areNotificationsEnabled();
    }
}
