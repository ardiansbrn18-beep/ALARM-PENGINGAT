package com.ardians.alarmpengingat;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Memasang ulang semua jadwal setelah HP restart atau aplikasi diperbarui. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            AlarmStore.createChannels(c);
            AlarmStore.rescheduleAll(c);
        } catch (Exception e) {
            // abaikan
        }
    }
}
