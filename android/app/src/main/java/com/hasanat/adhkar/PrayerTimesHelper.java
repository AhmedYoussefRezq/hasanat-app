package com.hasanat.adhkar;

import android.content.Context;

import com.batoulapps.adhan.CalculationMethod;
import com.batoulapps.adhan.CalculationParameters;
import com.batoulapps.adhan.Coordinates;
import com.batoulapps.adhan.Madhab;
import com.batoulapps.adhan.PrayerTimes;
import com.batoulapps.adhan.data.DateComponents;

import java.util.Calendar;
import java.util.Date;

final class PrayerTimesHelper {
    static final String[] ARABIC_NAMES = {"الفجر", "الظهر", "العصر", "المغرب", "العشاء"};
    private static final String[] ARABIC_DIGITS = {"٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"};

    private PrayerTimesHelper() {}

    static CalculationParameters parameters(String method) {
        CalculationMethod selected;
        switch (method == null ? "" : method) {
            case "MuslimWorldLeague":
                selected = CalculationMethod.MUSLIM_WORLD_LEAGUE;
                break;
            case "UmmAlQura":
                selected = CalculationMethod.UMM_AL_QURA;
                break;
            case "Karachi":
                selected = CalculationMethod.KARACHI;
                break;
            case "Dubai":
                selected = CalculationMethod.DUBAI;
                break;
            case "Kuwait":
                selected = CalculationMethod.KUWAIT;
                break;
            case "Qatar":
                selected = CalculationMethod.QATAR;
                break;
            case "Singapore":
                selected = CalculationMethod.SINGAPORE;
                break;
            case "NorthAmerica":
                selected = CalculationMethod.NORTH_AMERICA;
                break;
            case "MoonsightingCommittee":
                selected = CalculationMethod.MOON_SIGHTING_COMMITTEE;
                break;
            default:
                selected = CalculationMethod.EGYPTIAN;
                break;
        }

        CalculationParameters params = selected.getParameters();
        params.madhab = Madhab.SHAFI;
        return params;
    }

    static PrayerTimes forDay(Context context, Date day) {
        Coordinates coordinates = new Coordinates(PrayerPrefs.latitude(context), PrayerPrefs.longitude(context));
        return new PrayerTimes(coordinates, DateComponents.from(day), parameters(PrayerPrefs.method(context)));
    }

    static Date[] times(PrayerTimes prayerTimes) {
        return new Date[]{prayerTimes.fajr, prayerTimes.dhuhr, prayerTimes.asr, prayerTimes.maghrib, prayerTimes.isha};
    }

    static Date addDays(Date date, int days) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTime(date);
        calendar.add(Calendar.DAY_OF_YEAR, days);
        return calendar.getTime();
    }

    static String arabicNumber(long value) {
        String text = String.valueOf(value);
        StringBuilder builder = new StringBuilder(text.length());
        for (int i = 0; i < text.length(); i += 1) {
            char character = text.charAt(i);
            if (character >= '0' && character <= '9') {
                builder.append(ARABIC_DIGITS[character - '0']);
            } else {
                builder.append(character);
            }
        }
        return builder.toString();
    }

    static String clock(Date date) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTime(date);
        int hour = calendar.get(Calendar.HOUR);
        if (hour == 0) hour = 12;
        int minute = calendar.get(Calendar.MINUTE);
        String suffix = calendar.get(Calendar.AM_PM) == Calendar.AM ? "ص" : "م";
        String minuteText = minute < 10 ? "٠" + arabicNumber(minute) : arabicNumber(minute);
        return arabicNumber(hour) + ":" + minuteText + " " + suffix;
    }

    static String remaining(long milliseconds) {
        if (milliseconds <= 0) return "حان وقت الصلاة";
        long totalMinutes = (milliseconds + 59999) / 60000;
        long hours = totalMinutes / 60;
        long minutes = totalMinutes % 60;

        String hoursText = hours == 1 ? "ساعة" : hours == 2 ? "ساعتين" : arabicNumber(hours) + (hours <= 10 ? " ساعات" : " ساعة");
        String minutesText = minutes == 1 ? "دقيقة" : minutes == 2 ? "دقيقتين" : arabicNumber(minutes) + (minutes <= 10 ? " دقايق" : " دقيقة");

        if (hours > 0 && minutes > 0) return "باقي " + hoursText + " و" + minutesText;
        if (hours > 0) return "باقي " + hoursText;
        if (minutes > 0) return "باقي " + minutesText;
        return "باقي أقل من دقيقة";
    }
}
