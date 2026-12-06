package com.ardians.alarmpengingat;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import androidx.core.content.ContextCompat;
import org.json.JSONObject;

/** Dipanggil sistem Android tepat saat alarm/acara/timer jatuh tempo. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            JSONObject it = new JSONObject(i.getStringExtra("item"));
            String key = it.optString("key");
            String kind = it.optString("kind", "alarm");
            AlarmStore.removeItem(c, key);
            AlarmStore.createChannels(c);

            JSONObject rec = new JSONObject();
            rec.put("type", "fired");
            rec.put("key", key);
            rec.put("id", it.optLong("id"));
            rec.put("kind", kind);
            rec.put("t", it.optLong("t"));
            rec.put("at", System.currentTimeMillis());
            AlarmStore.log(c, rec);

            if (kind.equals("alarm") || kind.equals("sz") || kind.equals("timer")) {
                Intent s = new Intent(c, AlarmRingService.class);
                s.setAction(AlarmRingService.ACTION_RING);
                s.putExtra("item", it.toString());
                try {
                    ContextCompat.startForegroundService(c, s);
                } catch (Exception e) {
                    AlarmStore.postPlain(c, it, true);
                }
            } else {
                AlarmStore.postPlain(c, it, false);
            }
        } catch (Exception e) {
            // abaikan
        }
    }
}
