terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "ap-south-1" # Mumbai region
}

resource "aws_security_group" "devtrack_sg" {
  name        = "devtrack-sg"
  description = "Allow HTTP, Frontend, Backend, and SSH"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 5173
    to_port     = 5173
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 8000
    to_port     = 8000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "devtrack_server" {
  ami                    = "ami-0f58b397bc5c1f2e8" # Ubuntu 24.04 LTS (ap-south-1)
  instance_type          = "t3.micro"
  vpc_security_group_ids = [aws_security_group.devtrack_sg.id]

  user_data = <<-EOF
              #!/bin/bash
              apt-get update -y
              apt-get install -y docker.io docker-compose-v2 git
              systemctl enable --now docker
              curl -sfL https://get.k3s.io | sh -
              EOF

  tags = {
    Name = "DevTrack-Cloud-Server"
  }
}

output "server_public_ip" {
  value = aws_instance.devtrack_server.public_ip
}