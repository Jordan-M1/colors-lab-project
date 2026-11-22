CREATE DATABASE IF NOT EXISTS `database`;
USE `database`;

CREATE TABLE Users
(
    ID INT NOT NULL AUTO_INCREMENT,
    FirstName VARCHAR(50) NOT NULL DEFAULT '',
    LastName VARCHAR(50) NOT NULL DEFAULT '',
    Login VARCHAR(50) NOT NULL DEFAULT '',
    Password VARCHAR(50) NOT NULL DEFAULT '',
    PRIMARY KEY (ID)
) ENGINE = InnoDB;

CREATE TABLE Colors
(
    ID INT NOT NULL AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL DEFAULT '',
    UserID INT NOT NULL DEFAULT '0',
    PRIMARY KEY (ID)
) ENGINE = InnoDB;

INSERT INTO Users (FirstName, LastName, Login, Password) VALUES ('Test', 'User', 'testuser', 'testpass');
INSERT INTO Users (FirstName, LastName, Login, Password) VALUES ('Other', 'Person', 'otheruser', 'otherpass');

INSERT INTO Colors (Name, UserID) VALUES ('Blue', 1);
INSERT INTO Colors (Name, UserID) VALUES ('Red', 1);
INSERT INTO Colors (Name, UserID) VALUES ('Green', 2);

CREATE USER IF NOT EXISTS 'username'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON `database`.* TO 'username'@'localhost';
FLUSH PRIVILEGES;
