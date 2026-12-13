--
-- Esquema base de Ad-ccess
--


-- Dumped from database version 15.17
-- Dumped by pg_dump version 15.17

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: familiares; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.familiares (
    id integer NOT NULL,
    usuario_id integer,
    nombre character varying(255) NOT NULL,
    identificacion character varying(50),
    relacion character varying(100),
    foto text,
    CONSTRAINT chk_familiar_id_size CHECK (((length((identificacion)::text) >= 5) AND (length((identificacion)::text) <= 12)))
);


ALTER TABLE public.familiares OWNER TO postgres;

--
-- Name: familiares_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.familiares_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.familiares_id_seq OWNER TO postgres;

--
-- Name: familiares_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.familiares_id_seq OWNED BY public.familiares.id;


--
-- Name: minuta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.minuta (
    id integer NOT NULL,
    conserje_id integer,
    fecha timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    categoria character varying(50),
    descripcion text NOT NULL,
    importancia character varying(10) DEFAULT 'NORMAL'::character varying
);


ALTER TABLE public.minuta OWNER TO postgres;

--
-- Name: minuta_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.minuta_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.minuta_id_seq OWNER TO postgres;

--
-- Name: minuta_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.minuta_id_seq OWNED BY public.minuta.id;


--
-- Name: registros_acceso; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.registros_acceso (
    id integer NOT NULL,
    nombre_visitante character varying(100) NOT NULL,
    identificacion_visitante character varying(20) NOT NULL,
    usuario_visitado_id integer,
    motivo character varying(50),
    fecha_entrada timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_salida timestamp without time zone,
    conserje_id integer,
    observaciones text,
    tiene_vehiculo boolean DEFAULT false,
    placa_vehiculo character varying(10),
    tipo_vehiculo character varying(20),
    CONSTRAINT registros_acceso_motivo_check CHECK (((motivo)::text = ANY (ARRAY[('personal'::character varying)::text, ('trabajador'::character varying)::text])))
);


ALTER TABLE public.registros_acceso OWNER TO postgres;

--
-- Name: registros_acceso_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.registros_acceso_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.registros_acceso_id_seq OWNER TO postgres;

--
-- Name: registros_acceso_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.registros_acceso_id_seq OWNED BY public.registros_acceso.id;


--
-- Name: unidades_residenciales; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.unidades_residenciales (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    num_casas integer,
    parqueaderos_totales integer,
    admin_id integer
);


ALTER TABLE public.unidades_residenciales OWNER TO postgres;

--
-- Name: unidades_residenciales_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.unidades_residenciales_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.unidades_residenciales_id_seq OWNER TO postgres;

--
-- Name: unidades_residenciales_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.unidades_residenciales_id_seq OWNED BY public.unidades_residenciales.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nombre_completo character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    password character varying(255) NOT NULL,
    rol character varying(20) DEFAULT 'admin'::character varying,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    identificacion character varying(20),
    foto text,
    casa_apto character varying(20),
    telefono character varying(15),
    CONSTRAINT chk_usuario_id_size CHECK (((length((identificacion)::text) >= 5) AND (length((identificacion)::text) <= 12)))
);


ALTER TABLE public.usuarios OWNER TO postgres;

--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.usuarios_id_seq OWNER TO postgres;

--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: vehiculos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vehiculos (
    id integer NOT NULL,
    usuario_id integer,
    placa character varying(20) NOT NULL,
    tipo character varying(50),
    color character varying(50)
);


ALTER TABLE public.vehiculos OWNER TO postgres;

--
-- Name: vehiculos_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vehiculos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.vehiculos_id_seq OWNER TO postgres;

--
-- Name: vehiculos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vehiculos_id_seq OWNED BY public.vehiculos.id;


--
-- Name: familiares id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.familiares ALTER COLUMN id SET DEFAULT nextval('public.familiares_id_seq'::regclass);


--
-- Name: minuta id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.minuta ALTER COLUMN id SET DEFAULT nextval('public.minuta_id_seq'::regclass);


--
-- Name: registros_acceso id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_acceso ALTER COLUMN id SET DEFAULT nextval('public.registros_acceso_id_seq'::regclass);


--
-- Name: unidades_residenciales id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.unidades_residenciales ALTER COLUMN id SET DEFAULT nextval('public.unidades_residenciales_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Name: vehiculos id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehiculos ALTER COLUMN id SET DEFAULT nextval('public.vehiculos_id_seq'::regclass);


--
-- Name: familiares familiares_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
-- Name: minuta minuta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.minuta
    ADD CONSTRAINT minuta_pkey PRIMARY KEY (id);


--
-- Name: registros_acceso registros_acceso_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_acceso
    ADD CONSTRAINT registros_acceso_pkey PRIMARY KEY (id);


--
-- Name: unidades_residenciales unidades_residenciales_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.unidades_residenciales
    ADD CONSTRAINT unidades_residenciales_pkey PRIMARY KEY (id);


--
-- Name: familiares uq_familiar_identificacion; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.familiares
    ADD CONSTRAINT uq_familiar_identificacion UNIQUE (identificacion);


--
-- Name: usuarios uq_usuario_identificacion; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT uq_usuario_identificacion UNIQUE (identificacion);


--
-- Name: vehiculos uq_vehiculo_placa; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehiculos
    ADD CONSTRAINT uq_vehiculo_placa UNIQUE (placa);


--
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: vehiculos vehiculos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehiculos
    ADD CONSTRAINT vehiculos_pkey PRIMARY KEY (id);


--
-- Name: familiares familiares_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.familiares
    ADD CONSTRAINT familiares_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- Name: minuta minuta_conserje_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.minuta
    ADD CONSTRAINT minuta_conserje_id_fkey FOREIGN KEY (conserje_id) REFERENCES public.usuarios(id);


--
-- Name: registros_acceso registros_acceso_guarda_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_acceso
    ADD CONSTRAINT registros_acceso_guarda_id_fkey FOREIGN KEY (conserje_id) REFERENCES public.usuarios(id);


--
-- Name: registros_acceso registros_acceso_usuario_visitado_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_acceso
    ADD CONSTRAINT registros_acceso_usuario_visitado_id_fkey FOREIGN KEY (usuario_visitado_id) REFERENCES public.usuarios(id);


--
-- Name: unidades_residenciales unidades_residenciales_admin_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.unidades_residenciales
    ADD CONSTRAINT unidades_residenciales_admin_id_fkey FOREIGN KEY (admin_id) REFERENCES public.usuarios(id);


--
-- Name: vehiculos vehiculos_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehiculos
    ADD CONSTRAINT vehiculos_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--
