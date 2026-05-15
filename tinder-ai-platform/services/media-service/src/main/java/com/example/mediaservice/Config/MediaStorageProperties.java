package com.example.mediaservice.Config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "storage")
public class MediaStorageProperties {

    private String provider = "local";

    private String publicBaseUrl = "http://localhost:8083";

    private String localUploadDir = "uploads";
}