package com.subasta;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SubastaArteApplication {

	public static void main(String[] args) {
		SpringApplication.run(SubastaArteApplication.class, args);
	}

}
