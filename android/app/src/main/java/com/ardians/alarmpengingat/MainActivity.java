package com.ardians.alarmpengingat;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AlarmEnginePlugin.class);
        super.onCreate(savedInstanceState);
        AlarmEnginePlugin.setQuick(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        AlarmEnginePlugin.setQuick(intent);
    }
}
