package com.hasanat.adhkar;

import android.content.Context;
import android.content.SharedPreferences;

final class PrayerPrefs {
    static final String FILE = "hasanat_prayer";
    static final String KEY_CITY = "city";
    static final String KEY_LAT = "lat";
    static final String KEY_LON = "lon";
    static final String KEY_METHOD = "method";
    static final String KEY_COUNTDOWN = "countdown";

    private PrayerPrefs() {}

    static SharedPreferences get(Context context) {
        return context.getSharedPreferences(FILE, Context.MODE_PRIVATE);
    }

    static String city(Context context) {
        return get(context).getString(KEY_CITY, "القاهرة");
    }

    static float latitude(Context context) {
        return get(context).getFloat(KEY_LAT, 30.0444f);
    }

    static float longitude(Context context) {
        return get(context).getFloat(KEY_LON, 31.2357f);
    }

    static String method(Context context) {
        return get(context).getString(KEY_METHOD, "Egyptian");
    }

    static boolean countdown(Context context) {
        return get(context).getBoolean(KEY_COUNTDOWN, false);
    }
}
