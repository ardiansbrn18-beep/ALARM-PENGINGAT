package com.ardians.alarmpengingat;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/** Penyimpanan jadwal, channel notifikasi, dan fungsi bantu untuk mesin alarm. */
final class AlarmStore {
    static final String PREFS = "alarm_engine";
    static final String CH_RING = "alarm_ring_v1";
    static final String CH_EVENT = "alarm_event_v1";
    static final String CH_PRE = "alarm_pre_v1";
    static final String CH_LIVE = "alarm_live_v1";
    static final String CH_FALLBACK = "alarm_fallback_v1";
    static final String ACTION_FIRE = "com.ardians.alarmpengingat.ALARM_FIRE";
    static final int COLOR = 0xFF6C5CE7;

    private AlarmStore() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static int snoozeMin(Context c) { return prefs(c).getInt("snoozeMin", 5); }

    static int ringMin(Context c) { return prefs(c).getInt("ringMin", 5); }

    static int smallIcon(Context c) {
        int id = c.getResources().getIdentifier("ic_stat_alarm", "drawable", c.getPackageName());
        return id != 0 ? id : android.R.drawable.ic_lock_idle_alarm;
    }

    static PendingIntent openAppIntent(Context c, int code) {
        Intent i = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (i == null) i = new Intent();
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Channel hanya dibuat sekali. Suara channel tidak bisa diubah lewat kode setelah dibuat (bisa lewat pengaturan HP). */
    static void createChannels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        NotificationChannel ring = new NotificationChannel(CH_RING, "Alarm berbunyi", NotificationManager.IMPORTANCE_HIGH);
        ring.setDescription("Tampil saat alarm atau timer berbunyi. Suara diputar dengan nada alarm bawaan HP.");
        ring.setSound(null, null);
        ring.enableVibration(false);
        ring.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ring);

        NotificationChannel ev = new NotificationChannel(CH_EVENT, "Acara kalender", NotificationManager.IMPORTANCE_HIGH);
        ev.setDescription("Pengingat acara kalender. Suara memakai nada notifikasi bawaan HP.");
        ev.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ev);

        NotificationChannel pre = new NotificationChannel(CH_PRE, "Pengingat sebelum alarm", NotificationManager.IMPORTANCE_DEFAULT);
        pre.setDescription("Pengingat beberapa menit sebelum alarm atau acara.");
        nm.createNotificationChannel(pre);

        NotificationChannel live = new NotificationChannel(CH_LIVE, "Timer dan stopwatch berjalan", NotificationManager.IMPORTANCE_LOW);
        live.setDescription("Menampilkan timer dan stopwatch yang sedang berjalan.");
        live.setSound(null, null);
        live.enableVibration(false);
        nm.createNotificationChannel(live);

        NotificationChannel fb = new NotificationChannel(CH_FALLBACK, "Alarm (cadangan)", NotificationManager.IMPORTANCE_HIGH);
        fb.setDescription("Dipakai jika suara alarm tidak bisa diputar langsung.");
        fb.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
                new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build());
        fb.enableVibration(true);
        nm.createNotificationChannel(fb);
    }

    static synchronized JSONArray readArray(Context c, String key) {
        try {
            return new JSONArray(prefs(c).getString(key, "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    static synchronized void writeArray(Context c, String key, JSONArray a) {
        prefs(c).edit().putString(key, a.toString()).apply();
    }

    private static PendingIntent firePending(Context c, JSONObject it, int flags) throws Exception {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction(ACTION_FIRE);
        i.setData(Uri.parse("alarm://item/" + Uri.encode(it.getString("key"))));
        i.putExtra("item", it.toString());
        return PendingIntent.getBroadcast(c, 0, i, flags | PendingIntent.FLAG_IMMUTABLE);
    }

    static void setOne(Context c, JSONObject it) {
        try {
            long t = it.getLong("t");
            if (t < System.currentTimeMillis() - 2000) return;
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            PendingIntent pi = firePending(c, it, PendingIntent.FLAG_UPDATE_CURRENT);
            String kind = it.optString("kind", "alarm");
            if (kind.equals("alarm") || kind.equals("sz") || kind.equals("timer")) {
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, openAppIntent(c, 1)), pi);
            } else if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
            } else if (Build.VERSION.SDK_INT >= 23) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, pi);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, t, pi);
            }
        } catch (Exception e) {
            // abaikan satu jadwal yang gagal, yang lain tetap diproses
        }
    }

    private static void cancelOne(Context c, JSONObject it) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent pi = firePending(c, it, PendingIntent.FLAG_NO_CREATE);
            if (pi != null) {
                if (am != null) am.cancel(pi);
                pi.cancel();
            }
        } catch (Exception e) {
            // abaikan
        }
    }

    static synchronized void cancelAll(Context c) {
        JSONArray a = readArray(c, "items");
        for (int i = 0; i < a.length(); i++) {
            JSONObject it = a.optJSONObject(i);
            if (it != null) cancelOne(c, it);
        }
        writeArray(c, "items", new JSONArray());
    }

    static synchronized void schedule(Context c, JSONArray items, int snooze, int ring) {
        cancelAll(c);
        prefs(c).edit().putInt("snoozeMin", Math.max(1, snooze)).putInt("ringMin", Math.max(1, ring)).apply();
        JSONArray keep = new JSONArray();
        for (int i = 0; i < items.length(); i++) {
            JSONObject it = items.optJSONObject(i);
            if (it == null || !it.has("key") || !it.has("t")) continue;
            keep.put(it);
            setOne(c, it);
        }
        writeArray(c, "items", keep);
    }

    static synchronized void addItem(Context c, JSONObject it) {
        JSONArray a = readArray(c, "items");
        a.put(it);
        writeArray(c, "items", a);
        setOne(c, it);
    }

    static synchronized void removeItem(Context c, String key) {
        JSONArray a = readArray(c, "items");
        JSONArray b = new JSONArray();
        for (int i = 0; i < a.length(); i++) {
            JSONObject it = a.optJSONObject(i);
            if (it != null && !key.equals(it.optString("key"))) b.put(it);
        }
        writeArray(c, "items", b);
    }

    static synchronized void rescheduleAll(Context c) {
        JSONArray a = readArray(c, "items");
        for (int i = 0; i < a.length(); i++) {
            JSONObject it = a.optJSONObject(i);
            if (it != null) setOne(c, it);
        }
    }

    static synchronized void log(Context c, JSONObject rec) {
        JSONArray a = readArray(c, "log");
        a.put(rec);
        if (a.length() > 200) {
            JSONArray b = new JSONArray();
            for (int i = a.length() - 200; i < a.length(); i++) b.put(a.opt(i));
            a = b;
        }
        writeArray(c, "log", a);
    }

    static synchronized JSONArray drain(Context c) {
        JSONArray a = readArray(c, "log");
        writeArray(c, "log", new JSONArray());
        return a;
    }

    /** Notifikasi biasa (acara, pengingat, atau cadangan alarm). */
    static void postPlain(Context c, JSONObject it, boolean fallbackAlarm) {
        try {
            createChannels(c);
            String kind = it.optString("kind", "event");
            boolean pre = kind.equals("pre");
            String ch = fallbackAlarm ? CH_FALLBACK : (pre ? CH_PRE : CH_EVENT);
            String body = it.optString("body", "");
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, ch)
                    .setSmallIcon(smallIcon(c))
                    .setContentTitle(it.optString("title", "Pengingat"))
                    .setContentText(body)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                    .setAutoCancel(true)
                    .setColor(COLOR)
                    .setWhen(it.optLong("t", System.currentTimeMillis()))
                    .setShowWhen(true)
                    .setPriority(pre ? NotificationCompat.PRIORITY_DEFAULT : NotificationCompat.PRIORITY_HIGH)
                    .setCategory(fallbackAlarm ? NotificationCompat.CATEGORY_ALARM
                            : (pre ? NotificationCompat.CATEGORY_REMINDER : NotificationCompat.CATEGORY_EVENT))
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setContentIntent(openAppIntent(c, 20));
            if (Build.VERSION.SDK_INT < 26) b.setDefaults(Notification.DEFAULT_SOUND | Notification.DEFAULT_VIBRATE);
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(1000 + (it.optString("key", "x").hashCode() & 0x7fff), b.build());
        } catch (Exception e) {
            // abaikan
        }
    }

    static void liveShow(Context c, int id, String title, String text, long when, boolean countDown) {
        try {
            createChannels(c);
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_LIVE)
                    .setSmallIcon(smallIcon(c))
                    .setContentTitle(title)
                    .setContentText(text)
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setShowWhen(true)
                    .setWhen(when)
                    .setUsesChronometer(true)
                    .setChronometerCountDown(countDown)
                    .setColor(COLOR)
                    .setPriority(NotificationCompat.PRIORITY_LOW)
                    .setContentIntent(openAppIntent(c, 10 + id));
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(8000 + id, b.build());
        } catch (Exception e) {
            // abaikan
        }
    }

    static void liveCancel(Context c, int id) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(8000 + id);
    }
}
