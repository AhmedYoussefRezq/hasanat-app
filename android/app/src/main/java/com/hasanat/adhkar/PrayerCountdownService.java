package com.hasanat.adhkar;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

import com.batoulapps.adhan.PrayerTimes;

import java.util.Date;

public class PrayerCountdownService extends Service {
    private static final String CHANNEL_ID = "prayer_countdown";
    private static final int NOTIFICATION_ID = 5077;
    private static final long TICK_MS = 15000L;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean ticking = false;

    private final Runnable ticker = new Runnable() {
        @Override
        public void run() {
            if (!PrayerPrefs.countdown(PrayerCountdownService.this)) {
                stopSelf();
                return;
            }
            NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (manager != null) {
                manager.notify(NOTIFICATION_ID, buildNotification());
            }
            handler.postDelayed(this, TICK_MS);
        }
    };

    public static void start(Context context) {
        Intent intent = new Intent(context, PrayerCountdownService.class);
        try {
            ContextCompat.startForegroundService(context, intent);
        } catch (Exception ignored) {
            // أندرويد مانع تشغيل الخدمة من الخلفية في الحالة دي.
        }
    }

    public static void stop(Context context) {
        try {
            context.stopService(new Intent(context, PrayerCountdownService.class));
        } catch (Exception ignored) {
            // الخدمة مش شغالة.
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        createChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification notification = buildNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }

        if (!ticking) {
            ticking = true;
            handler.postDelayed(ticker, TICK_MS);
        }

        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        ticking = false;
        handler.removeCallbacks(ticker);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "عدّاد الصلاة",
                NotificationManager.IMPORTANCE_LOW
        );
        channel.setDescription("الوقت المتبقي للصلاة القادمة");
        channel.setShowBadge(false);
        channel.setSound(null, null);
        channel.enableVibration(false);
        manager.createNotificationChannel(channel);
    }

    private Notification buildNotification() {
        Date now = new Date();
        PrayerTimes today = PrayerTimesHelper.forDay(this, now);
        Date[] times = PrayerTimesHelper.times(today);

        int nextIndex = -1;
        for (int i = 0; i < times.length; i += 1) {
            if (times[i].after(now)) {
                nextIndex = i;
                break;
            }
        }

        Date next;
        int index;
        if (nextIndex >= 0) {
            next = times[nextIndex];
            index = nextIndex;
        } else {
            PrayerTimes tomorrow = PrayerTimesHelper.forDay(this, PrayerTimesHelper.addDays(now, 1));
            next = PrayerTimesHelper.times(tomorrow)[0];
            index = 0;
        }

        Date previous;
        if (index > 0) {
            previous = times[index - 1];
        } else {
            PrayerTimes yesterday = PrayerTimesHelper.forDay(this, PrayerTimesHelper.addDays(now, -1));
            previous = PrayerTimesHelper.times(yesterday)[4];
        }

        long remainingMs = next.getTime() - now.getTime();
        long span = next.getTime() - previous.getTime();
        int progress = 0;
        if (span > 0) {
            progress = (int) Math.max(0, Math.min(100, ((now.getTime() - previous.getTime()) * 100) / span));
        }

        String name = PrayerTimesHelper.ARABIC_NAMES[index];
        String title = remainingMs <= 0 ? "حان الآن وقت صلاة " + name : "الصلاة القادمة: " + name;
        String text = remainingMs <= 0
                ? "الله أكبر"
                : PrayerTimesHelper.remaining(remainingMs) + " · " + PrayerTimesHelper.clock(next);

        Intent launch = new Intent(this, MainActivity.class);
        launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                this,
                0,
                launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_prayer)
                .setContentTitle(title)
                .setContentText(text)
                .setSubText(PrayerPrefs.city(this))
                .setContentIntent(pendingIntent)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(false)
                .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setProgress(100, progress, false)
                .setSilent(true)
                .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
                .setColor(0xFFA4512F)
                .build();
    }
}
