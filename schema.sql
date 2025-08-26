CREATE DATABASE tq_airline;

CREATE TABLE IF NOT EXISTS account(
id integer GENERATED ALWAYS AS IDENTITY primary key,
role varchar(50),
fullname varchar(60),
email varchar(50) unique,
password varchar(80),
created_date timestamp
);

CREATE TABLE IF NOT EXISTS airline(
id integer GENERATED ALWAYS AS IDENTITY primary key,
name varchar(60),
hq varchar(40),
image_id varchar(40),
created_date timestamp,
updated_date timestamp
);

CREATE TABLE IF NOT EXISTS flight_review(
id integer GENERATED ALWAYS AS IDENTITY primary key,
airline_id integer,
account_email varchar(50),
rating smallint,
ratings smallint[],
review text,
from_location varchar(40),
to_location varchar(40),
is_verified boolean,
flight_date timestamp,
created_date timestamp,
updated_date timestamp,
foreign key(airline_id) references airline(id) on delete cascade,
foreign key(account_email) references account(email)
);

CREATE TABLE IF NOT EXISTS airlines_images (
  image_id varchar(40),
  image_data bytea
);
CREATE TABLE IF NOT EXISTS reviews_images (
  image_id varchar(40),
  image_data bytea
);

COMMIT;
