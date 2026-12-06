package com.ardians.alarmpengingat;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import androidx.core.app.NotificationCompat;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Memutar nada alarm bawaan HP berulang-ulang sampai dimatikan atau habis waktu.
 * Berjalan sebagai foreground service, jadi suara tidak berhenti saat panel notifikasi dibuka.
 */
public class AlarmRingService extends Service {
    static final String ACTION_RING = "com.ardians.alarmpengingat.RING";
    static final String ACTION_STOP = "com.ardians.alarmpengingat.STOP";
    static final String ACTION_SNOOZE = "com.ardians.alarmpengingat.SNOOZE";
    static final int NOTIF_ID = 7001;

    private static final List<JSONObject> ACTIVE = new ArrayList<>();

    private MediaPlayer player;
    private Vibrator vibrator;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private Runnable timeout;

    static synchronized JSONArray activeJson() {
        JSONArray a = new JSONArray();
        for (JSONObject o : ACTIVE) a.put(o);
        return a;
    }

    private static synchronized List<JSONObject> snapshot() {
        return new ArrayList<>(ACTIVE);
    }

    private static synchronized void clearActive() {
        ACTIVE.clear();
    }

    private static synchronized void addActive(JSONObject it) {
        String key = it.optString("key");
        for (JSONObject o : ACTIVE) {
            if (key.equals(o.optString("key"))) return;
        }
        ACTIVE.add(it);
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String act = intent == null ? null : intent.getAction();
        if (ACTION_STOP.equals(act)) {
            finish();
            return START_NOT_STICKY;
        }
        if (ACTION_SNOOZE.equals(act)) {
            snoozeAll();
            finish();
            return START_NOT_STICKY;
        }
        if (ACTION_RING.equals(act)) {
            try {
                addActive(new JSONObject(intent.getStringExtra("item")));
            } catch (Exception e) {
                // data rusak, tetap tampilkan notifikasi umum
            }
        }
        AlarmStore.createChannels(this);
        startFg(buildNotification());
        if (snapshot().isEmpty()) {
            finish();
            return START_NOT_STICKY;
        }
        startSound();
        armTimeout();
        return START_NOT_STICKY;
    }

    private void startFg(Notification n) {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(NOTIF_ID, n);
            }
        } catch (Exception e) {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) nm.notify(NOTIF_ID, n);
            } catch (Exception x) {
                // abaikan
            }
        }
    }

    private Notification buildNotification() {
        List<JSONObject> list = snapshot();
        int n = list.size();
        JSONObject top = n > 0 ? list.get(n - 1) : null;
        String title = n == 0 ? "Alarm" : (n == 1 ? top.optString("title", "Alarm") : n + " alarm berbunyi");
        String body = n == 0 ? "" : (n == 1 ? top.optString("body", "") : top.optString("title", "Alarm"));
        boolean snoozable = false;
        for (JSONObject o : list) {
            if (!"timer".equals(o.optString("kind", "alarm"))) snoozable = true;
        }

        Intent stop = new Intent(this, AlarmRingService.class);
        stop.setAction(ACTION_STOP);
        PendingIntent stopPi = PendingIntent.getService(this, 3, stop, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent snooze = new Intent(this, AlarmRingService.class);
        snooze.setAction(ACTION_SNOOZE);
        PendingIntent snoozePi = PendingIntent.getService(this, 4, snooze, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        long when = top != null ? top.optLong("t", System.currentTimeMillis()) : System.currentTimeMillis();
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, AlarmStore.CH_RING)
                .setSmallIcon(AlarmStore.smallIcon(this))
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setOngoing(true)
                .setAutoCancel(false)
                .setColor(AlarmStore.COLOR)
                .setColorized(true)
                .setWhen(when)
                .setShowWhen(true)
                .setContentIntent(AlarmStore.openAppIntent(this, 2))
                .addAction(0, "Matikan", stopPi);
        if (snoozable) b.addAction(0, "Tunda " + AlarmStore.snoozeMin(this) + " menit", snoozePi);
        return b.build();
    }

    private void startSound() {
        if (player != null) return;
        List<Uri> cands = new ArrayList<>();
        cands.add(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM));
        cands.add(RingtoneManager.getActualDefaultRingtoneUri(this, RingtoneManager.TYPE_ALARM));
        cands.add(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION));
        cands.add(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE));
        for (Uri u : cands) {
            if (u == null) continue;
            MediaPlayer mp = new MediaPlayer();
            try {
                mp.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build());
                mp.setDataSource(this, u);
                mp.setLooping(true);
                mp.prepare();
                mp.start();
                player = mp;
                break;
            } catch (Exception e) {
                try {
                    mp.release();
                } catch (Exception x) {
                    // abaikan
                }
            }
        }
        if (player == null) {
            // tidak ada nada yang bisa diputar: pakai notifikasi cadangan berbunyi
            for (JSONObject it : snapshot()) AlarmStore.postPlain(this, it, true);
        }
        try {
            vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null && vibrator.hasVibrator()) {
                long[] pattern = {0, 700, 500};
                if (Build.VERSION.SDK_INT >= 26) {
                    vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0));
                } else {
                    vibrator.vibrate(pattern, 0);
                }
            }
        } catch (Exception e) {
            // abaikan
        }
    }

    private void stopSound() {
        if (player != null) {
            try {
                player.stop();
            } catch (Exception e) {
                // abaikan
            }
            try {
                player.release();
            } catch (Exception e) {
                // abaikan
            }
            player = null;
        }
        if (vibrator != null) {
            try {
                vibrator.cancel();
            } catch (Exception e) {
                // abaikan
            }
        }
    }

    private void armTimeout() {
        if (timeout != null) handler.removeCallbacks(timeout);
        timeout = new Runnable() {
            @Override
            public void run() {
                finish();
            }
        };
        handler.postDelayed(timeout, AlarmStore.ringMin(this) * 60000L);
    }

    private void snoozeAll() {
        long until = System.currentTimeMillis() + AlarmStore.snoozeMin(this) * 60000L;
        for (JSONObject it : snapshot()) {
            if ("timer".equals(it.optString("kind", "alarm"))) continue;
            try {
                long id = it.optLong("id");
                JSONObject sz = new JSONObject();
                sz.put("key", id + ":" + until + ":s");
                sz.put("id", id);
                sz.put("kind", "sz");
                sz.put("t", until);
                sz.put("title", it.optString("title", "Alarm"));
                sz.put("body", it.optString("body", ""));
                AlarmStore.addItem(this, sz);
                JSONObject rec = new JSONObject();
                rec.put("type", "snooze");
                rec.put("id", id);
                rec.put("key", it.optString("key"));
                rec.put("until", until);
                AlarmStore.log(this, rec);
            } catch (Exception e) {
                // abaikan
            }
        }
    }

    private void finish() {
        if (timeout != null) handler.removeCallbacks(timeout);
        stopSound();
        clearActive();
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(NOTIF_ID);
        } catch (Exception e) {
            // abaikan
        }
        try {
            if (Build.VERSION.SDK_INT >= 24) {
                stopForeground(Service.STOP_FOREGROUND_REMOVE);
            } else {
                stopForeground(true);
            }
        } catch (Exception e) {
            // abaikan
        }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        stopSound();
        super.onDestroy();
    }
}
