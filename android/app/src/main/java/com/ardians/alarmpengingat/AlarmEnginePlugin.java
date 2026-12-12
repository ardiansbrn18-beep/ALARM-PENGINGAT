package com.ardians.alarmpengingat;

import android.content.Context;
import android.content.Intent;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;

/** Jembatan antara JavaScript aplikasi dan mesin alarm native. */
@CapacitorPlugin(name = "AlarmEngine")
public class AlarmEnginePlugin extends Plugin {

    private static volatile String quick;

    /** Dipanggil MainActivity saat aplikasi dibuka lewat tombol cepat (menekan lama ikon aplikasi). */
    static void setQuick(Intent i) {
        if (i == null) return;
        String q = i.getStringExtra("quick");
        if (q != null && !q.isEmpty()) {
            quick = q;
            i.removeExtra("quick");
        }
    }

    @PluginMethod
    public void launch(PluginCall call) {
        JSObject r = new JSObject();
        r.put("quick", quick == null ? "" : quick);
        quick = null;
        call.resolve(r);
    }

    @Override
    public void load() {
        AlarmStore.createChannels(getContext());
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        try {
            JSArray arr = call.getArray("items");
            int snooze = call.getInt("snoozeMin", 5);
            int ring = call.getInt("ringMin", 5);
            AlarmStore.schedule(getContext(), arr == null ? new JSONArray() : arr, snooze, ring);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void cancelAll(PluginCall call) {
        try {
            AlarmStore.cancelAll(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void drain(PluginCall call) {
        try {
            JSObject ret = new JSObject();
            ret.put("records", AlarmStore.drain(getContext()));
            ret.put("ringing", AlarmRingService.activeJson());
            call.resolve(ret);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void stopRing(PluginCall call) {
        try {
            Context c = getContext();
            Intent i = new Intent(c, AlarmRingService.class);
            i.setAction(AlarmRingService.ACTION_STOP);
            c.startService(i);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void liveShow(PluginCall call) {
        try {
            int id = call.getInt("id", 1);
            String title = call.getString("title", "Timer");
            String text = call.getString("text", "");
            long when = call.getLong("when", System.currentTimeMillis());
            boolean countDown = call.getBoolean("countDown", false);
            AlarmStore.liveShow(getContext(), id, title, text, when, countDown);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void liveCancel(PluginCall call) {
        try {
            AlarmStore.liveCancel(getContext(), call.getInt("id", 1));
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void liveCancelAll(PluginCall call) {
        try {
            AlarmStore.liveCancel(getContext(), 1);
            AlarmStore.liveCancel(getContext(), 2);
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }
}
