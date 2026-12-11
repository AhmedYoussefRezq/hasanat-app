package com.hasanat.adhkar;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PrayerPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
