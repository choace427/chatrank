<?php
/*
Plugin Name: ChatRank
Description: Boost your domain's AI interoperability with an LLMs.txt file
Version: 1.1
Author: ChatRank
*/

add_action('init', function () {
    if (trim($_SERVER['REQUEST_URI'], '/') === 'llms.txt') {
        $remote_url = 'https://chatrank.ai/hosted/tools/llms.txt?domain=' . urlencode($_SERVER['HTTP_HOST']);

        $response = wp_remote_get($remote_url);

        if (is_wp_error($response)) {
            status_header(500);
            echo 'Failed to fetch llms.txt.';
        } else {
            header('Content-Type: text/plain');
            echo wp_remote_retrieve_body($response);
        }
        exit;
    }
});
